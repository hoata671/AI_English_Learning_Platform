from pydantic import BaseModel, Field


class ChatMessage(BaseModel):
    role: str = Field(..., pattern="^(user|assistant)$")
    content: str = Field(..., min_length=1, max_length=2000)


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=2000)
    history: list[ChatMessage] = Field(default_factory=list)
    lessonTopic: str | None = None


class ExplainRequest(BaseModel):
    exerciseId: str
    userAnswer: str | None = None


class FeedbackRequest(BaseModel):
    lessonTopic: str | None = None


class ConversationRequest(BaseModel):
    scenario: str = Field(..., min_length=3, max_length=300)
    message: str = Field(..., min_length=1, max_length=2000)
    history: list[ChatMessage] = Field(default_factory=list)
    level: str | None = Field(default=None, max_length=100)


class EvaluateWritingRequest(BaseModel):
    text: str = Field(..., min_length=20, max_length=5000)
    prompt: str | None = Field(default=None, max_length=1000)
    level: str | None = Field(default=None, max_length=100)
    learningGoal: str | None = Field(default=None, max_length=500)


class AIResponse(BaseModel):
    message: str
    fallback: bool = False


class WritingEvaluationResponse(AIResponse):
    score: int


class ConversationResponse(AIResponse):
    vocabularySuggestions: list[str] = []
    grammarCorrection: str | None = None
