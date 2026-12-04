import api from "@/lib/api";
import { fakeDelay, readDb, writeDb } from "./mock/db";

const getAgents = () => readDb("agents", []);

export async function getAllAgents() {
  return getAgentsApi();
}

export async function createAgent(payload) {
  if (process.env.NEXT_PUBLIC_USE_MOCK === "true") {
    await fakeDelay();
    const agents = getAgents();
    if (agents.some((agent) => agent.name.toLowerCase() === payload.name.trim().toLowerCase())) {
      const error = new Error("Agent name should be unique");
      error.status = 400;
      throw error;
    }
    const agent = {
      _id: `agent-${Date.now()}`,
      ...payload,
      isActive: true,
      createdAt: Date.now(),
    };
    writeDb("agents", [agent, ...agents]);
    return agent;
  }
  const { data } = await api.post("/api/agent", payload);
  return data;
}

export async function getAgentsApi() {
  if (process.env.NEXT_PUBLIC_USE_MOCK === "true") {
    await fakeDelay();
    return getAgents();
  }
  const { data } = await api.get("/api/agent/all");
  return data;
}

export async function deleteAgent(id) {
  if (process.env.NEXT_PUBLIC_USE_MOCK === "true") {
    await fakeDelay();
    writeDb("agents", getAgents().filter((agent) => agent._id !== id));
    return { message: "Agent deleted successfully" };
  }
  const { data } = await api.delete(`/api/agent/${id}`);
  return data;
}
