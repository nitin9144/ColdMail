import api from "@/lib/api";

export async function getIntegrations() {
  const { data } = await api.get("/api/integrations");
  return data;
}
