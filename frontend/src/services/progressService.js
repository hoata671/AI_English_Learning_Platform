import httpClient from "../api/httpClient";

export async function getUserProgress(userId) {
  const response = await httpClient.get(`/progress/${userId}`);
  return response.data;
}

