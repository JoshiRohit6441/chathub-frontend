import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  token:
    typeof window !== "undefined"
      ? (localStorage.getItem("token") as string | null)
      : null,
  isAuthenticated:
    typeof window !== "undefined"
      ? !!localStorage.getItem("token")
      : false,
  loading: false,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setToken: (state, action) => {
      state.token = action.payload;
      state.isAuthenticated = true;

      if (typeof window !== "undefined") {
        localStorage.setItem("token", action.payload);
      }
    },

    loadToken: (state) => {
      if (typeof window !== "undefined") {
        const token = localStorage.getItem("token");
        state.token = token;
        state.isAuthenticated = !!token;
      }
    },

    logout: (state) => {
      state.token = null;
      state.isAuthenticated = false;

      if (typeof window !== "undefined") {
        localStorage.removeItem("token");
      }
    },
  },
});

export const { setToken, loadToken, logout } = authSlice.actions;
export default authSlice.reducer;