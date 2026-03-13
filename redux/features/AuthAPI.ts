import { catalogueSlice } from "../services/commonApiSlice";

const authAPI = catalogueSlice.injectEndpoints({
  endpoints: (builder) => ({
    loginUser: builder.mutation({
      query: (formData: any) => ({
        url: `/login`,
        method: "POST",
        body: formData,
      }),
    }),

    getProfile: builder.query({
      query: () => `/profile`,
    }),

    registerUser: builder.mutation({
      query: (formData: any) => ({
        url: `/register`,
        method: "POST",
        body: formData,
      }),
    }),

    getUsers: builder.query({
      query: ({ search, page, limit }) =>
        `/search-users?search=${search}&page=${page}&limit=${limit}`,
    }),
    getGroupPrivateChat: builder.query({
      query: ({ search, type, page, limit }) =>
        `/get-groups-private-chats?search=${search}&type=${type}&page=${page}&limit=${limit}`,
    }),
    getUsersFriends: builder.query({
      query: ({ search, page, limit }) =>
        `/get-user-friends?search=${search}&page=${page}&limit=${limit}`,
    }),
    getChatsAllMessages: builder.query({
      query: ({ chatId, page, limit }) =>
        `/get-chats-all-messages/${chatId}?page=${page}&limit=${limit}`,
    }),
  }),
});

export const {
  useLoginUserMutation,
  useGetProfileQuery,
  useRegisterUserMutation,
  useGetUsersQuery,
  useGetGroupPrivateChatQuery,
  useGetUsersFriendsQuery,
  useGetChatsAllMessagesQuery,
} = authAPI;
