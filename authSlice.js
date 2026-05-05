import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  user: JSON.parse(localStorage.getItem("medix_user") || "null"),
  accessToken: localStorage.getItem("medix_access_token"),
  refreshToken: localStorage.getItem("medix_refresh_token"),
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setAuth(state, action) {
      state.user = action.payload.user;
      state.accessToken = action.payload.accessToken;
      state.refreshToken = action.payload.refreshToken;
      localStorage.setItem("medix_access_token", action.payload.accessToken);
      localStorage.setItem("medix_refresh_token", action.payload.refreshToken);
      localStorage.setItem("medix_user", JSON.stringify(action.payload.user));
    },
    clearAuth(state) {
      state.user = null;
      state.accessToken = null;
      state.refreshToken = null;
      localStorage.clear();
    },
  },
});

export const { setAuth, clearAuth } = authSlice.actions;
export default authSlice.reducer;
