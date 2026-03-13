import {
  createApi,
  fetchBaseQuery,
  BaseQueryFn,
  FetchArgs,
  FetchBaseQueryError,
} from "@reduxjs/toolkit/query/react";
import toast from "react-hot-toast";

const baseQuery = fetchBaseQuery({
  baseUrl: process.env.NEXT_PUBLIC_BASE_URL,
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as any)?.auth?.token;

    if (token) {
      headers.set("authorization", `Bearer ${token}`);
    }

    return headers;
  },
});

const baseQueryWithAuth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  try {
    const result = await baseQuery(args, api, extraOptions);

    if (result.error) {
      const errorData = (result.error?.data as any)?.message;
      if (errorData) {
        toast.error(errorData);
      }
      return { error: result.error };
    }

    return { data: result.data };
  } catch (error: any) {
    return {
      error: {
        status: "FETCH_ERROR",
        data: error?.message || "Something went wrong",
      } as FetchBaseQueryError,
    };
  }
};

export const catalogueSlice = createApi({
  reducerPath: "catalogueSlice",
  baseQuery: baseQueryWithAuth,
  endpoints: (builder) => ({}),
  tagTypes: [],
});
