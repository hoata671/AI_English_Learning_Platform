import httpClient from "../api/httpClient";

export async function getLessons() {
  const response = await httpClient.get("/lessons");
  return response.data;
}

export async function getLesson(lessonId) {
  const response = await httpClient.get(`/lessons/${lessonId}`);
  return response.data;
}

export async function createLesson(payload) {
  const response = await httpClient.post("/lessons", payload);
  return response.data;
}

export async function updateLesson(lessonId, payload) {
  const response = await httpClient.put(`/lessons/${lessonId}`, payload);
  return response.data;
}

export async function deleteLesson(lessonId) {
  await httpClient.delete(`/lessons/${lessonId}`);
}
