import httpClient from "../api/httpClient";

export async function searchGlobal(keyword) {
  const response = await httpClient.get("/search", { params: { q: keyword } });
  return response.data;
}

