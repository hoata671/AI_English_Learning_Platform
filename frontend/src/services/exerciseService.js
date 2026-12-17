import httpClient from "../api/httpClient";

export async function getExercise(exerciseId) {
  const response = await httpClient.get(`/exercises/${exerciseId}`);
  return response.data;
}

export async function submitExercise(exerciseId, userAnswer) {
  const response = await httpClient.post(`/exercises/${exerciseId}/submit`, { userAnswer });
  return response.data;
}

export async function getExercises(lessonId) {
  const response = await httpClient.get("/exercises", { params: lessonId ? { lessonId } : {} });
  return response.data;
}

export async function createExercise(payload) {
  const response = await httpClient.post("/exercises", payload);
  return response.data;
}

export async function updateExercise(exerciseId, payload) {
  const response = await httpClient.put(`/exercises/${exerciseId}`, payload);
  return response.data;
}

export async function deleteExercise(exerciseId) {
  await httpClient.delete(`/exercises/${exerciseId}`);
}
