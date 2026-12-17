import re

from fastapi import APIRouter, Depends, HTTPException, status
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.ai.services import (
    AIService,
    build_learning_instructions,
    fallback_chat_response,
    fallback_explanation,
    fallback_feedback,
)
from app.dependencies import get_current_user, get_db
from app.schemas.ai import (
    AIResponse,
    ChatRequest,
    ConversationRequest,
    ConversationResponse,
    EvaluateWritingRequest,
    ExplainRequest,
    FeedbackRequest,
    WritingEvaluationResponse,
)
from app.schemas.user import UserPublic
from app.services.activity_service import create_activity_log
from app.services.ai_conversation_service import save_ai_conversation
from app.services.exercise_service import ensure_exercise_exists, list_user_submissions


router = APIRouter(prefix="/ai", tags=["AI"])


@router.post("/chat", response_model=AIResponse)
async def ai_chat(
    payload: ChatRequest,
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: UserPublic = Depends(get_current_user),
):
    history_text = "\n".join([f"{item.role}: {item.content}" for item in payload.history[-6:]])
    input_text = (
        f"Learner: {current_user.name}\n"
        f"Lesson topic: {payload.lessonTopic or 'general English'}\n"
        f"Recent conversation:\n{history_text or 'No previous messages.'}\n"
        f"Question: {payload.message}\n"
        "Answer in 2-5 short paragraphs. Use plain text only, without Markdown symbols."
    )
    service = AIService()
    message, fallback = await service.generate(
        instructions=build_learning_instructions("Answer learner questions about grammar, vocabulary, lessons, and exercises."),
        input_text=input_text,
        fallback=fallback_chat_response(),
    )
    await save_ai_conversation(
        db,
        user_id=current_user.id,
        context=f"chat:{payload.lessonTopic or 'general'}",
        messages=[
            *[item.model_dump() for item in payload.history[-6:]],
            {"role": "user", "content": payload.message},
            {"role": "assistant", "content": message},
        ],
    )
    await create_activity_log(db, current_user.id, "ai", "Used AI chatbot")
    return AIResponse(message=message, fallback=fallback)


@router.post("/explain", response_model=AIResponse)
async def ai_explain(
    payload: ExplainRequest,
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: UserPublic = Depends(get_current_user),
):
    exercise = await ensure_exercise_exists(db, payload.exerciseId)
    options = "\n".join([f"- {option}" for option in exercise.get("options", [])]) or "No options"
    input_text = (
        f"Exercise type: {exercise['type']}\n"
        f"Question: {exercise['question']}\n"
        f"Options:\n{options}\n"
        f"Correct answer: {exercise['answer']}\n"
        f"Learner answer: {payload.userAnswer or 'Not provided'}\n"
        "Explain why the correct answer works and why the learner answer is correct or incorrect. "
        "Keep it focused on English learning. Use plain text only, without Markdown symbols."
    )
    service = AIService()
    message, fallback = await service.generate(
        instructions=build_learning_instructions("Explain exercise answers clearly after a learner submits an exercise."),
        input_text=input_text,
        fallback=fallback_explanation(exercise.get("answer")),
    )
    await save_ai_conversation(
        db,
        user_id=current_user.id,
        context=f"exercise:{payload.exerciseId}",
        messages=[
            {"role": "user", "content": input_text},
            {"role": "assistant", "content": message},
        ],
    )
    await create_activity_log(db, current_user.id, "ai", f"Requested AI explanation for exercise {payload.exerciseId}")
    return AIResponse(message=message, fallback=fallback)


@router.post("/feedback", response_model=AIResponse)
async def ai_feedback(
    payload: FeedbackRequest,
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: UserPublic = Depends(get_current_user),
):
    submissions = await list_user_submissions(db, current_user.id)
    if not submissions:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No submissions available for feedback",
        )

    recent = submissions[:10]
    average_score = round(sum(item.score for item in recent) / len(recent), 1)
    submission_lines = "\n".join(
        [f"- exerciseId={item.exerciseId}, score={item.score}, answer={item.userAnswer[:120]}" for item in recent]
    )
    input_text = (
        f"Learner: {current_user.name}\n"
        f"Lesson topic: {payload.lessonTopic or 'mixed lessons'}\n"
        f"Recent average score: {average_score}\n"
        f"Recent submissions:\n{submission_lines}\n"
        "Give personalized feedback with strengths, weak points, and 3 practical next steps. "
        "Use plain text only, without Markdown symbols."
    )
    service = AIService()
    message, fallback = await service.generate(
        instructions=build_learning_instructions("Give personalized learning feedback based on exercise submissions."),
        input_text=input_text,
        fallback=fallback_feedback(),
    )
    await save_ai_conversation(
        db,
        user_id=current_user.id,
        context=f"feedback:{payload.lessonTopic or 'mixed'}",
        messages=[
            {"role": "user", "content": input_text},
            {"role": "assistant", "content": message},
        ],
    )
    await create_activity_log(db, current_user.id, "ai", "Requested AI learning feedback")
    return AIResponse(message=message, fallback=fallback)


@router.post("/evaluate-writing", response_model=WritingEvaluationResponse)
async def ai_evaluate_writing(
    payload: EvaluateWritingRequest,
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: UserPublic = Depends(get_current_user),
):
    fallback_message = (
        "AI writing evaluation is temporarily unavailable. Basic estimate: focus on clear structure, grammar accuracy, "
        "and specific vocabulary."
    )
    input_text = (
        f"Learner: {current_user.name}\n"
        f"Level: {payload.level or 'not specified'}\n"
        f"Learning goal: {payload.learningGoal or 'general English writing'}\n"
        f"Writing prompt: {payload.prompt or 'No prompt provided'}\n"
        f"Student writing:\n{payload.text}\n"
        "Evaluate the writing. Return concise feedback with: score out of 100, strengths, grammar issues, vocabulary suggestions, and next steps. "
        "Use plain text only, without Markdown symbols."
    )
    service = AIService()
    message, fallback = await service.generate(
        instructions=build_learning_instructions("Evaluate learner writing with constructive English-learning feedback."),
        input_text=input_text,
        fallback=fallback_message,
    )
    score = estimate_writing_score(payload.text)
    await save_ai_conversation(
        db,
        user_id=current_user.id,
        context="evaluate-writing",
        messages=[
            {"role": "user", "content": input_text},
            {"role": "assistant", "content": message},
        ],
    )
    await create_activity_log(db, current_user.id, "ai", f"Requested AI writing evaluation with score {score}")
    return WritingEvaluationResponse(message=message, fallback=fallback, score=score)


def estimate_writing_score(text: str) -> int:
    word_count = len(text.split())
    if word_count >= 120:
        return 85
    if word_count >= 70:
        return 75
    if word_count >= 35:
        return 65
    return 50


@router.post("/conversation", response_model=ConversationResponse)
async def ai_conversation(
    payload: ConversationRequest,
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: UserPublic = Depends(get_current_user),
):
    history_text = "\n".join([f"{item.role}: {item.content}" for item in payload.history[-8:]])
    fallback_message = (
        "Let's continue the roleplay. Please answer with one clear sentence, and I will help improve your grammar."
    )
    input_text = (
        f"Learner: {current_user.name}\n"
        f"Level: {payload.level or 'A2-B1'}\n"
        f"Scenario: {payload.scenario}\n"
        f"Conversation so far:\n{history_text or 'No previous messages.'}\n"
        f"Learner message: {payload.message}\n"
        "Continue the roleplay as the conversation partner. Then include a short grammar correction and 3 vocabulary suggestions. "
        "Use plain text only. Do not use Markdown symbols such as *, **, #, or bullet formatting."
    )
    service = AIService()
    message, fallback = await service.generate(
        instructions=build_learning_instructions(
            "Run interactive English roleplay. Keep the conversation natural, correct grammar gently, and suggest useful vocabulary."
        ),
        input_text=input_text,
        fallback=fallback_message,
    )
    conversation_message, grammar, vocabulary = split_roleplay_response(message)
    await save_ai_conversation(
        db,
        user_id=current_user.id,
        context=f"conversation:{payload.scenario}",
        messages=[
            *[item.model_dump() for item in payload.history[-8:]],
            {"role": "user", "content": payload.message},
            {"role": "assistant", "content": message},
        ],
    )
    await create_activity_log(db, current_user.id, "ai", f"Practiced AI roleplay: {payload.scenario}")
    return ConversationResponse(
        message=conversation_message,
        fallback=fallback,
        vocabularySuggestions=vocabulary,
        grammarCorrection=grammar,
    )


def clean_ai_fragment(value: str) -> str:
    cleaned = re.sub(r"[*_`#]+", "", value)
    cleaned = re.sub(r"^\s*[^\w]+", "", cleaned)
    cleaned = re.sub(r"^\s*\d+[.)]\s*", "", cleaned)
    cleaned = re.sub(r"\s+", " ", cleaned)
    return cleaned.strip()


def split_inline_section(line: str) -> tuple[str, str]:
    if ":" not in line:
        return line, ""

    label, value = line.split(":", 1)
    return label.strip(), value.strip()


def add_vocabulary_items(items: list[str], value: str) -> None:
    for part in re.split(r"[,;|]", value):
        cleaned = clean_ai_fragment(part)
        if cleaned and cleaned.lower() not in {"vocabulary", "vocabulary suggestions", "suggestions"}:
            items.append(cleaned)


def split_roleplay_response(message: str) -> tuple[str, str, list[str]]:
    conversation_lines: list[str] = []
    grammar_lines: list[str] = []
    vocabulary: list[str] = []
    section = "conversation"

    for raw_line in message.splitlines():
        cleaned = clean_ai_fragment(raw_line)
        if not cleaned:
            continue

        label, inline_value = split_inline_section(cleaned)
        lower_label = label.lower()

        if lower_label in {"grammar", "grammar correction", "correction", "corrected sentence"}:
            section = "grammar"
            if inline_value:
                grammar_lines.append(inline_value)
            continue

        if lower_label in {"vocabulary", "vocabulary suggestions", "suggestions", "useful vocabulary"}:
            section = "vocabulary"
            if inline_value:
                add_vocabulary_items(vocabulary, inline_value)
            continue

        if section == "grammar":
            grammar_lines.append(cleaned)
            continue

        if section == "vocabulary" or re.match(r"^\d+[.)]\s+", raw_line.strip()):
            add_vocabulary_items(vocabulary, cleaned)
            continue

        conversation_lines.append(cleaned)

    conversation = "\n".join(conversation_lines).strip()
    if not conversation:
        conversation = "Let's continue. Please answer with one clear sentence."

    grammar = "\n".join(grammar_lines).strip() or extract_grammar_note(message)
    suggestions = dedupe_preserve_order(vocabulary or extract_vocabulary_suggestions(message))[:3]
    return conversation, grammar, suggestions


def dedupe_preserve_order(items: list[str]) -> list[str]:
    seen: set[str] = set()
    result: list[str] = []
    for item in items:
        key = item.lower()
        if key not in seen:
            seen.add(key)
            result.append(item)
    return result


def extract_vocabulary_suggestions(message: str) -> list[str]:
    suggestions: list[str] = []
    for line in message.splitlines():
        lower = line.lower()
        if "vocabulary" in lower or "suggestion" in lower or line.strip().startswith("-") or re.match(r"^\s*\d+[.)]\s+", line):
            cleaned = clean_ai_fragment(line)
            if cleaned and len(cleaned) <= 80 and cleaned.lower() not in {"vocabulary suggestions", "vocabulary"}:
                suggestions.append(cleaned)
    return dedupe_preserve_order(suggestions)[:3] or ["Could you clarify?", "I would like to...", "That sounds helpful."]


def extract_grammar_note(message: str) -> str | None:
    for line in message.splitlines():
        if "grammar" in line.lower() or "correction" in line.lower():
            return clean_ai_fragment(line)
    return "Review subject-verb agreement and word order in your last sentence."
