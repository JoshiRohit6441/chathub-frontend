import { configureStore } from "@reduxjs/toolkit";
import { catalogueSlice } from "./services/commonApiSlice";
import authSlice from "./services/authSlice";
import allModalSlice from "./services/allModalSlice";

export const store = configureStore({
  reducer: {
    [catalogueSlice.reducerPath]: catalogueSlice.reducer,
    auth: authSlice,
    allCommonModal: allModalSlice,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(catalogueSlice.middleware),
  devTools: true,
});
