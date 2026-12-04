import api from "@/lib/api";

export async function chat(message, history = []) {
  const { data } = await api.post("/api/chat", { message, history });
  return data;
}
