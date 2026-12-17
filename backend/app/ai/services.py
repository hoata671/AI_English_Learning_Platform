import httpx

from app.config.settings import settings


OPENAI_RESPONSES_URL = "https://api.openai.com/v1/responses"


class AIService:
    def __init__(self) -> None:
        self.model = settings.openai_model
        self.api_key = settings.openai_api_key

    async def generate(self, instructions: str, input_text: str, fallback: str) -> tuple[str, bool]:
        if not self.api_key:
            return fallback, True

        payload = {
            "model": self.model,
            "instructions": instructions,
            "input": input_text,
            "max_output_tokens": 500,
        }
        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json",
        }

        try:
            async with httpx.AsyncClient(timeout=20.0) as client:
                response = await client.post(OPENAI_RESPONSES_URL, json=payload, headers=headers)
                response.raise_for_status()
                data = response.json()
                if data.get("status") == "failed":
                    return fallback, True
                return self._extract_output_text(data) or fallback, False
        except (httpx.HTTPError, ValueError, KeyError):
            return fallback, True

    @staticmethod
    def _extract_output_text(data: dict) -> str:
        if data.get("output_text"):
            return data["output_text"].strip()

        chunks: list[str] = []
        for output_item in data.get("output", []):
            for content_item in output_item.get("content", []):
                text = content_item.get("text")
                if text:
                    chunks.append(text)

        return "\n".join(chunks).strip()


def build_learning_instructions(task: str) -> str:
    return (
        "You are STAR ENGLISH, an AI tutor for English learners. "
        "Keep responses educational, concise, friendly, and directly related to English learning. "
        "Use simple explanations, include examples when useful, and avoid unsafe or unrelated content. "
        f"Task: {task}"
    )


def fallback_chat_response() -> str:
    return "AI support is temporarily unavailable. Please review the lesson content and try again shortly."


def fallback_explanation(correct_answer: str | None = None) -> str:
    if correct_answer:
        return f"AI explanation is temporarily unavailable. The correct answer is: {correct_answer}."
    return "AI explanation is temporarily unavailable. Please compare your answer with the lesson content."


def fallback_feedback() -> str:
    return "AI feedback is temporarily unavailable. Keep practicing completed lessons and review exercises with low scores."
