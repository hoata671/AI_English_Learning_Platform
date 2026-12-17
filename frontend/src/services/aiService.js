import httpClient from "../api/httpClient";

export function getAIErrorMessage(error) {
  if (error.code === "ECONNABORTED" || error.message?.toLowerCase().includes("timeout")) {
    return "AI is taking longer than expected. Please try again in a moment.";
  }

  if (!error.response) {
    return "AI service is unreachable. Check your connection and try again.";
  }

  return error.response?.data?.detail || "AI service is temporarily unavailable. Please try again later.";
}

export async function sendChatMessage(payload) {
  const response = await httpClient.post("/ai/chat", payload);
  return response.data;
}

export async function explainExercise(payload) {
  const response = await httpClient.post("/ai/explain", payload);
  return response.data;
}

export async function getLearningFeedback(payload = {}) {
  const response = await httpClient.post("/ai/feedback", payload);
  return response.data;
}

export async function sendConversationMessage(payload) {
  const response = await httpClient.post("/ai/conversation", payload);
  return response.data;
}
