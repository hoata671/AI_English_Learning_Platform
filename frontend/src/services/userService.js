import httpClient from "../api/httpClient";

export async function getUsers() {
  const response = await httpClient.get("/users");
  return response.data;
}

export async function createUser(payload) {
  const response = await httpClient.post("/users", payload);
  return response.data;
}

export async function updateUser(userId, payload) {
  const response = await httpClient.put(`/users/${userId}`, payload);
  return response.data;
}

export async function deleteUser(userId) {
  await httpClient.delete(`/users/${userId}`);
}

