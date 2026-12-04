import { createSlice } from "@reduxjs/toolkit";

const userSlice = createSlice({
  name: "user",
  initialState: {
    userData: {
      _id: "demo-user",
      name: "Demo User",
      email: "demo@automate.ai",
      avatar: "https://api.dicebear.com/9.x/initials/svg?seed=Demo%20User",
      credits: 3000,
    },
  },
  reducers: {
    setUserData(state, action) { state.userData = action.payload; },
    deductCredits(state, action) {
      if (state.userData) state.userData.credits = Math.max(0, state.userData.credits - action.payload);
    },
    addCredits(state, action) {
      if (state.userData) state.userData.credits += action.payload;
    },
  },
});

export const { setUserData, deductCredits, addCredits } = userSlice.actions;
export default userSlice.reducer;
