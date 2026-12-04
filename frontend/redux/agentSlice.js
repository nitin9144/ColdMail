import { createSlice } from "@reduxjs/toolkit";

const agentSlice = createSlice({
  name: "agent",
  initialState: { agents: [], selectedAgent: null, agentsLoading: false },
  reducers: {
    setAgents(state, action) { state.agents = action.payload; },
    setSelectedAgent(state, action) { state.selectedAgent = action.payload; },
    setAgentsLoading(state, action) { state.agentsLoading = action.payload; },
    removeAgent(state, action) {
      state.agents = state.agents.filter((agent) => agent._id !== action.payload);
      if (state.selectedAgent?._id === action.payload) state.selectedAgent = null;
    },
    addAgent(state, action) { state.agents = [action.payload, ...state.agents]; },
  },
});

export const { setAgents, setSelectedAgent, setAgentsLoading, removeAgent, addAgent } =
  agentSlice.actions;
export default agentSlice.reducer;
