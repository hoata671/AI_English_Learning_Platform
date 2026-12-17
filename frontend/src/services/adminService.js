import httpClient from "../api/httpClient";

export async function getAnalytics() {
  const response = await httpClient.get("/admin/analytics");
  return response.data;
}

