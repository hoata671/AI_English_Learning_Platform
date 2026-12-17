import httpClient from "../api/httpClient";

export async function getAllResults() {
  const response = await httpClient.get("/results");
  return response.data;
}

export async function getMyResults() {
  const response = await httpClient.get("/results/me");
  return response.data;
}

export async function deleteResult(resultId) {
  await httpClient.delete(`/results/${resultId}`);
}

export async function updateResultScore(resultId, payload) {
  const response = await httpClient.patch(`/results/${resultId}/score`, payload);
  return response.data;
}

