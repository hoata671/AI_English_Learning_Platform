import httpClient from "../api/httpClient";

export async function getNotifications() {
  const response = await httpClient.get("/notifications");
  return response.data;
}

export async function markAllNotificationsRead() {
  await httpClient.patch("/notifications/read-all");
}

