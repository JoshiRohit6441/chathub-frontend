"use client";

import { socket } from "@/lib/socket";
import {
  useGetGroupPrivateChatQuery,
  useGetProfileQuery,
  useGetUsersFriendsQuery,
} from "@/redux/features/AuthAPI";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { ChatSelection } from "./types";

type SidebarTab = "Chats" | "Groups" | "Users";

type ApiUser = {
  _id: string;
  id?: string;
  full_name: string;
  user_name: string;
  email: string;
  profile_picture: string | null;
  active_status: string;
};

type ApiChatItem = {
  _id: string;
  chatType: "private" | "group";
  participants: (ApiUser | string)[];
  groupName?: string;
  groupAdmin?: string;
  createdAt: string;
  updatedAt: string;
};

type SelectableUser = {
  id: string;
  initials: string;
  name: string;
  email: string;
  online: boolean;
  status: string;
  profilePicture: string | null;
};

type DisplayChat = {
  id: string;
  chatType: "private" | "group";
  name: string;
  subtitle: string;
  initials: string;
  online: boolean;
  profilePicture: string | null;
  participantIds: string[];
  peerId?: string;
};

type ChatSidebarProps = {
  onSelectChat: (chat: ChatSelection) => void;
  selectedChatId: string | null;
};

const getInitials = (name: string) => {
  const parts = name.trim().split(/\s+/);
  if (!parts.length) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
};

const normalizeProfilePictureUrl = (url: string | null) => {
  if (!url) return null;
  return url.replace(/\\/g, "/");
};

const isPopulatedUser = (participant: ApiUser | string): participant is ApiUser =>
  typeof participant !== "string";

export default function ChatSidebar({
  onSelectChat,
  selectedChatId,
}: ChatSidebarProps) {
  const [activeTab, setActiveTab] = useState<SidebarTab>("Chats");
  const [isCreateGroupOpen, setIsCreateGroupOpen] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);

  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [usersPage, setUsersPage] = useState(1);
  const [usersList, setUsersList] = useState<ApiUser[]>([]);
  const [privateChatsList, setPrivateChatsList] = useState<ApiChatItem[]>([]);
  const [groupChatsList, setGroupChatsList] = useState<ApiChatItem[]>([]);
  const [selectedUser, setSelectedUser] = useState<SelectableUser | null>(null);
  const [isCreatingPrivateChat, setIsCreatingPrivateChat] = useState(false);
  const [isCreatingGroup, setIsCreatingGroup] = useState(false);
  const [targetGroupChat, setTargetGroupChat] = useState<DisplayChat | null>(null);
  const [newParticipants, setNewParticipants] = useState<string[]>([]);
  const [isAddingParticipants, setIsAddingParticipants] = useState(false);

  const limit = 10;

  const toggleMember = (memberId: string) => {
    setSelectedMembers((current) =>
      current.includes(memberId)
        ? current.filter((id) => id !== memberId)
        : [...current, memberId],
    );
  };

  const toggleNewParticipant = (memberId: string) => {
    setNewParticipants((current) =>
      current.includes(memberId)
        ? current.filter((id) => id !== memberId)
        : [...current, memberId],
    );
  };

  const closeModal = () => {
    setIsCreateGroupOpen(false);
    setGroupName("");
    setSelectedMembers([]);
  };

  const handleTabChange = (tab: SidebarTab) => {
    setActiveTab(tab);
    setUsersPage(1);
  };

  const { data: profileResponse } = useGetProfileQuery(undefined);
  const currentUserId =
    profileResponse?.data?._id ||
    profileResponse?.data?.id ||
    profileResponse?.data?.data?._id ||
    profileResponse?.data?.data?.id;

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 400);

    return () => clearTimeout(timer);
  }, [searchInput]);

  const queryParams = useMemo(
    () => ({
      search: debouncedSearch,
      page: usersPage,
      limit,
    }),
    [debouncedSearch, usersPage],
  );

  const {
    data: searchUsers,
    isLoading,
    isFetching,
  } = useGetUsersFriendsQuery(queryParams, {
    skip: activeTab !== "Users" && !isCreateGroupOpen,
  });

  const privateChatParams = useMemo(
    () => ({
      search: debouncedSearch,
      type: "private",
      page: usersPage,
      limit,
    }),
    [debouncedSearch, usersPage],
  );

  const groupChatParams = useMemo(
    () => ({
      search: debouncedSearch,
      type: "group",
      page: usersPage,
      limit,
    }),
    [debouncedSearch, usersPage],
  );

  const {
    data: privateChatResponse,
    isLoading: isPrivateLoading,
    isFetching: isPrivateFetching,
  } = useGetGroupPrivateChatQuery(privateChatParams, {
    skip: activeTab !== "Chats",
  });

  const {
    data: groupChatResponse,
    isLoading: isGroupLoading,
    isFetching: isGroupFetching,
  } = useGetGroupPrivateChatQuery(groupChatParams, {
    skip: activeTab !== "Groups",
  });

  const apiUsers: ApiUser[] = searchUsers?.data?.data ?? [];

  const pagination = searchUsers?.data?.pagination;

  const totalPages = pagination?.totalPages ?? 1;
  const currentPage = pagination?.page ?? usersPage;

  const hasMoreUsers = currentPage < totalPages;

  const apiPrivateChats: ApiChatItem[] = privateChatResponse?.data?.data ?? [];
  const privatePagination = privateChatResponse?.data?.pagination;
  const hasMorePrivateChats =
    (privatePagination?.page ?? usersPage) <
    (privatePagination?.totalPages ?? 1);

  const apiGroupChats: ApiChatItem[] = groupChatResponse?.data?.data ?? [];
  const groupPagination = groupChatResponse?.data?.pagination;
  const hasMoreGroupChats =
    (groupPagination?.page ?? usersPage) < (groupPagination?.totalPages ?? 1);

  useEffect(() => {
    setUsersPage(1);
    if (activeTab === "Users" || isCreateGroupOpen) {
      setUsersList([]);
    } else if (activeTab === "Chats") {
      setPrivateChatsList([]);
    } else {
      setGroupChatsList([]);
    }
  }, [debouncedSearch, activeTab, isCreateGroupOpen]);

  useEffect(() => {
    if (activeTab !== "Users" && !isCreateGroupOpen) return;
    if (!apiUsers.length) return;

    setUsersList((prev) => {
      if (usersPage === 1) return apiUsers;
      const existingIds = new Set(prev.map((user) => user._id));
      const newUsers = apiUsers.filter((user) => !existingIds.has(user._id));
      if (!newUsers.length) return prev;
      return [...prev, ...newUsers];
    });
  }, [apiUsers, usersPage, activeTab, isCreateGroupOpen]);

  useEffect(() => {
    if (activeTab !== "Chats") return;
    if (!apiPrivateChats.length) return;

    setPrivateChatsList((prev) => {
      if (usersPage === 1) return apiPrivateChats;

      const existingIds = new Set(prev.map((chat) => chat._id));
      const newChats = apiPrivateChats.filter(
        (chat) => !existingIds.has(chat._id),
      );
      if (!newChats.length) return prev;
      return [...prev, ...newChats];
    });
  }, [apiPrivateChats, usersPage, activeTab]);

  useEffect(() => {
    if (activeTab !== "Groups") return;
    if (!apiGroupChats.length) return;

    setGroupChatsList((prev) => {
      if (usersPage === 1) return apiGroupChats;

      const existingIds = new Set(prev.map((chat) => chat._id));
      const newChats = apiGroupChats.filter(
        (chat) => !existingIds.has(chat._id),
      );
      if (!newChats.length) return prev;
      return [...prev, ...newChats];
    });
  }, [apiGroupChats, usersPage, activeTab]);

  useEffect(() => {
    const onChatCreated = (chat: ApiChatItem) => {
      if (!chat?._id) return;
      if (chat.chatType === "group") {
        setGroupChatsList((prev) => {
          if (prev.some((item) => item._id === chat._id)) return prev;
          return [chat, ...prev];
        });
        return;
      }

      setPrivateChatsList((prev) => {
        if (prev.some((item) => item._id === chat._id)) return prev;
        return [chat, ...prev];
      });
    };

    socket.on("chat_created", onChatCreated);
    return () => {
      socket.off("chat_created", onChatCreated);
    };
  }, []);

  const usersForDisplay: SelectableUser[] = usersList.map((user) => ({
    id: user._id || user.id || "",
    initials: getInitials(user.full_name || user.user_name || "User"),
    name: user.full_name || user.user_name,
    email: user.email,
    online: user.active_status?.toLowerCase() === "online",
    status: user.active_status?.toLowerCase() || "offline",
    profilePicture: normalizeProfilePictureUrl(user.profile_picture),
  }));

  const privateChatsForDisplay: DisplayChat[] = privateChatsList.map((chat) => {
    const otherParticipant =
      chat.participants.find(
        (participant) =>
          isPopulatedUser(participant) &&
          participant._id !== currentUserId &&
          participant.id !== currentUserId,
      ) || chat.participants[0];

    const populatedParticipant = isPopulatedUser(otherParticipant)
      ? otherParticipant
      : null;

    const name =
      populatedParticipant?.full_name ||
      populatedParticipant?.user_name ||
      "Unknown";
    const status = populatedParticipant?.active_status?.toLowerCase() || "offline";

    const participantIds = chat.participants
      .map((participant) =>
        isPopulatedUser(participant)
          ? participant._id || participant.id || ""
          : participant,
      )
      .filter(Boolean);
    const peerIdFromProfile = participantIds.find(
      (participantId) => participantId !== currentUserId,
    );
    const peerIdFromPopulated = populatedParticipant
      ? populatedParticipant._id || populatedParticipant.id || ""
      : "";
    const peerId = peerIdFromProfile || peerIdFromPopulated || participantIds[0] || "";

    return {
      id: chat._id,
      chatType: "private",
      name,
      subtitle: populatedParticipant?.email || "",
      initials: getInitials(name),
      online: status === "online",
      profilePicture: normalizeProfilePictureUrl(
        populatedParticipant?.profile_picture ?? null,
      ),
      participantIds,
      peerId,
    };
  });

  const groupsForDisplay: DisplayChat[] = groupChatsList.map((chat) => {
    const groupName = chat.groupName?.trim() || "Unnamed Group";
    const membersCount = chat.participants?.length ?? 0;
    return {
      id: chat._id,
      chatType: "group",
      name: groupName,
      subtitle: `${membersCount} members`,
      initials: getInitials(groupName),
      online: false,
      profilePicture: null,
      participantIds: chat.participants
        .map((participant) =>
          isPopulatedUser(participant)
            ? participant._id || participant.id || ""
            : participant,
        )
        .filter(Boolean),
    };
  });

  /*
  -------------------------
  Infinite Scroll
  -------------------------
  */
  const handleListScroll = (event: React.UIEvent<HTMLDivElement>) => {
    const target = event.currentTarget;
    const reachedBottom =
      target.scrollHeight - target.scrollTop <= target.clientHeight + 80;

    if (!reachedBottom) return;

    if (activeTab === "Users") {
      if (isFetching || !hasMoreUsers) return;
      setUsersPage((prev) => prev + 1);
      return;
    }

    if (activeTab === "Chats") {
      if (isPrivateFetching || !hasMorePrivateChats) return;
      setUsersPage((prev) => prev + 1);
      return;
    }

    if (activeTab === "Groups" && !isGroupFetching && hasMoreGroupChats) {
      setUsersPage((prev) => prev + 1);
    }
  };

  const startPrivateConversation = () => {
    if (!selectedUser || isCreatingPrivateChat) return;

    setIsCreatingPrivateChat(true);

    if (!socket.connected) {
      socket.connect();
    }

    socket.emit(
      "create_private_chat",
      { userId: selectedUser.id },
      (response: { success: boolean; message?: string; chat?: ApiChatItem }) => {
        setIsCreatingPrivateChat(false);

        if (response?.success) {
          toast.success(`Conversation started with ${selectedUser.name}`);
          if (response.chat?._id) {
            onSelectChat({
              id: response.chat._id,
              name: selectedUser.name,
              subtitle: selectedUser.email,
              chatType: "private",
              online: selectedUser.online,
              profilePicture: selectedUser.profilePicture,
              participantIds: [currentUserId, selectedUser.id].filter(Boolean),
              peerId: selectedUser.id,
            });
            setPrivateChatsList((prev) => {
              if (prev.some((chat) => chat._id === response.chat?._id)) return prev;
              return [response.chat as ApiChatItem, ...prev];
            });
          }
          setSelectedUser(null);
          return;
        }

        toast.error(response?.message || "Could not start conversation");
      },
    );
  };

  const createGroupConversation = () => {
    if (!groupName.trim()) {
      toast.error("Please enter group name");
      return;
    }

    if (!selectedMembers.length) {
      toast.error("Please select at least one member");
      return;
    }

    if (isCreatingGroup) return;

    setIsCreatingGroup(true);

    if (!socket.connected) {
      socket.connect();
    }

    socket.emit(
      "create_group_chat",
      {
        groupName: groupName.trim(),
        participants: selectedMembers,
      },
      (response: {
        success: boolean;
        message?: string;
        chat?: ApiChatItem;
      }) => {
        setIsCreatingGroup(false);

        if (response?.success) {
          toast.success("Group created successfully");
          closeModal();
          if (response.chat?.chatType === "group") {
            setActiveTab("Groups");
            setGroupChatsList((prev) => [
              response.chat as ApiChatItem,
              ...prev,
            ]);
            onSelectChat({
              id: response.chat._id,
              name: response.chat.groupName || groupName.trim(),
              subtitle: `${response.chat.participants?.length || 0} members`,
              chatType: "group",
              online: false,
              profilePicture: null,
              participantIds: response.chat.participants
                ?.map((participant) =>
                  isPopulatedUser(participant)
                    ? participant._id || participant.id || ""
                    : participant,
                )
                .filter(Boolean),
            });
          }
          return;
        }

        toast.error(response?.message || "Could not create group");
      },
    );
  };

  const addParticipantsToGroup = () => {
    if (!targetGroupChat?.id) return;
    if (!newParticipants.length) {
      toast.error("Please select at least one user");
      return;
    }
    if (isAddingParticipants) return;

    setIsAddingParticipants(true);

    if (!socket.connected) {
      socket.connect();
    }

    socket.emit(
      "add_new_participant",
      { chatId: targetGroupChat.id, userIds: newParticipants },
      (response: { success: boolean; message?: string; chat?: ApiChatItem }) => {
        setIsAddingParticipants(false);

        if (response?.success) {
          toast.success("Participants added");
          if (response.chat?._id) {
            setGroupChatsList((prev) =>
              prev.map((chat) =>
                chat._id === response.chat?._id
                  ? (response.chat as ApiChatItem)
                  : chat,
              ),
            );
          }
          setTargetGroupChat(null);
          setNewParticipants([]);
          return;
        }

        toast.error(response?.message || "Could not add participants");
      },
    );
  };

  return (
    <>
      <aside className="flex min-h-0 w-full flex-col bg-white">
        {/* HEADER */}
        <div className="border-b border-[#edf0f5] p-3 md:p-4">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#2e7eff] text-sm font-semibold text-white md:h-10 md:w-10">
                YO
              </div>

              <div>
                <p className="text-sm font-semibold text-[#1f2a44] md:text-[15px]">You</p>

                <p className="flex items-center gap-1 text-xs text-[#7a8599]">
                  <span className="h-2 w-2 rounded-full bg-[#38c172]" />
                  Online
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsCreateGroupOpen(true)}
              className="flex h-8 w-8 items-center justify-center rounded-full text-lg text-[#8490a4] hover:bg-[#f3f6fb] md:text-xl"
            >
              +
            </button>
          </div>

          {/* SEARCH */}
          <div className="flex items-center gap-2 rounded-xl border border-[#e7ebf2] bg-[#f7f9fc] px-3 py-2">
            <span className="text-sm text-[#a2adbf]">⌕</span>

            <input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder={
                activeTab === "Users"
                  ? "Search users..."
                  : activeTab === "Groups"
                    ? "Search groups..."
                    : "Search conversations..."
              }
              className="w-full bg-transparent text-sm outline-none"
            />
          </div>

          {/* TABS */}
          <div className="mt-3 grid grid-cols-3 rounded-xl bg-[#f3f6fb] p-1 text-sm">
            {(["Chats", "Groups", "Users"] as SidebarTab[]).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => handleTabChange(tab)}
                className={`rounded-lg py-2 ${
                  activeTab === tab
                    ? "bg-white font-medium text-[#2f3a52]"
                    : "text-[#8894a8]"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
          {activeTab === "Groups" && (
            <button
              type="button"
              onClick={() => setIsCreateGroupOpen(true)}
              className="mt-3 w-full rounded-xl bg-[#2f68f4] py-2.5 text-sm font-semibold text-white transition hover:bg-[#2457d6]"
            >
              Create Group
            </button>
          )}
        </div>

        {/* LIST */}
        <div
          className="min-h-0 flex-1 overflow-y-auto py-2"
          onScroll={handleListScroll}
        >
          {activeTab === "Users" ? (
            <>
              {usersForDisplay.map((user) => (
                <div
                  key={user.id}
                  onClick={() => setSelectedUser(user)}
                  className="mx-2 flex cursor-pointer items-center gap-3 rounded-xl px-3 py-3 hover:bg-[#f7f9fc]"
                >
                  {user.profilePicture ? (
                    <img
                      src={user.profilePicture}
                      alt={user.name}
                      className="h-10 w-10 rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#e9edf4]">
                      {user.initials}
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{user.name}</p>

                    <p className="truncate text-sm text-gray-500">
                      {user.email}
                    </p>

                    <div className="mt-0.5 flex items-center gap-1.5">
                      <span
                        className={`h-2 w-2 rounded-full ${
                          user.online ? "bg-[#22c55e]" : "bg-[#b6becd]"
                        }`}
                      />
                      <span
                        className={`text-xs ${
                          user.online ? "text-[#22c55e]" : "text-[#97a0b2]"
                        }`}
                      >
                        {user.online ? "online" : "offline"}
                      </span>
                    </div>
                  </div>
                </div>
              ))}

              {isLoading && (
                <p className="px-4 py-3 text-sm text-gray-400">
                  Loading users...
                </p>
              )}

              {isFetching && usersPage > 1 && (
                <p className="px-4 py-3 text-sm text-gray-400">
                  Loading more...
                </p>
              )}
            </>
          ) : activeTab === "Chats" ? (
            <>
              {privateChatsForDisplay.map((chat) => (
                <div
                  key={chat.id}
                  onClick={() =>
                    onSelectChat({
                      id: chat.id,
                      name: chat.name,
                      subtitle: chat.subtitle,
                      chatType: chat.chatType,
                      online: chat.online,
                      profilePicture: chat.profilePicture,
                      participantIds: chat.participantIds,
                      peerId: chat.peerId,
                    })
                  }
                  className={`mx-2 flex cursor-pointer items-center gap-3 rounded-xl px-3 py-3 ${
                    selectedChatId === chat.id ? "bg-[#eef3fb]" : "hover:bg-[#f7f9fc]"
                  }`}
                >
                  {chat.profilePicture ? (
                    <img
                      src={chat.profilePicture}
                      alt={chat.name}
                      className="h-10 w-10 rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#e9edf4] text-sm font-semibold text-[#5d6980]">
                      {chat.initials}
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{chat.name}</p>
                    <p className="truncate text-sm text-gray-500">
                      {chat.subtitle}
                    </p>
                  </div>

                  <span
                    className={`h-2.5 w-2.5 rounded-full ${
                      chat.online ? "bg-[#22c55e]" : "bg-[#b6becd]"
                    }`}
                  />
                </div>
              ))}

              {isPrivateLoading && (
                <p className="px-4 py-3 text-sm text-gray-400">
                  Loading chats...
                </p>
              )}

              {!isPrivateLoading && privateChatsForDisplay.length === 0 && (
                <p className="px-4 py-3 text-sm text-gray-400">
                  No chats found.
                </p>
              )}

              {isPrivateFetching && usersPage > 1 && (
                <p className="px-4 py-3 text-sm text-gray-400">
                  Loading more...
                </p>
              )}
            </>
          ) : (
            <>
              {groupsForDisplay.map((group) => (
                <div
                  key={group.id}
                  className={`mx-2 flex items-center gap-3 rounded-xl px-3 py-3 ${
                    selectedChatId === group.id ? "bg-[#eef3fb]" : "hover:bg-[#f7f9fc]"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() =>
                      onSelectChat({
                        id: group.id,
                        name: group.name,
                        subtitle: group.subtitle,
                        chatType: group.chatType,
                        online: false,
                        profilePicture: null,
                        participantIds: group.participantIds,
                      })
                    }
                    className="flex min-w-0 flex-1 items-center gap-3 text-left"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#e9edf4] text-sm font-semibold text-[#5d6980]">
                      {group.initials}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">{group.name}</p>
                      <p className="truncate text-sm text-gray-500">
                        {group.subtitle}
                      </p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTargetGroupChat(group);
                      setNewParticipants([]);
                    }}
                    className="rounded-md px-2 py-1 text-xs font-medium text-[#2f68f4] hover:bg-[#edf3ff]"
                  >
                    Add
                  </button>
                </div>
              ))}

              {isGroupLoading && (
                <p className="px-4 py-3 text-sm text-gray-400">
                  Loading groups...
                </p>
              )}

              {!isGroupLoading && groupsForDisplay.length === 0 && (
                <p className="px-4 py-3 text-sm text-gray-400">
                  No groups found.
                </p>
              )}

              {isGroupFetching && usersPage > 1 && (
                <p className="px-4 py-3 text-sm text-gray-400">
                  Loading more...
                </p>
              )}
            </>
          )}
        </div>
      </aside>

      {selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-[0_20px_50px_rgba(15,23,42,0.25)]">
            <h3 className="text-xl font-semibold text-[#1f2a44]">
              Start conversation
            </h3>
            <p className="mt-2 text-sm text-[#6f7d95]">
              Do you want to start conversation with{" "}
              <span className="font-semibold text-[#1f2a44]">
                {selectedUser.name}
              </span>
              ?
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                className="rounded-xl border border-[#d8e0ec] px-4 py-2 text-sm font-semibold text-[#334258] transition hover:bg-[#f6f8fb]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={startPrivateConversation}
                disabled={isCreatingPrivateChat}
                className="rounded-xl bg-[#2f68f4] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#2457d6] disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isCreatingPrivateChat ? "Starting..." : "Start"}
              </button>
            </div>
          </div>
        </div>
      )}

      {targetGroupChat && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="max-h-[88vh] w-full max-w-[580px] overflow-y-auto rounded-2xl bg-white p-7 shadow-[0_20px_50px_rgba(15,23,42,0.25)]">
            <div className="mb-5 flex items-start justify-between">
              <div>
                <h3 className="text-2xl font-semibold text-[#1f2a44]">
                  Add Participants
                </h3>
                <p className="mt-1 text-sm text-[#6f7d95]">
                  Select users to add in{" "}
                  <span className="font-semibold">{targetGroupChat.name}</span>.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setTargetGroupChat(null);
                  setNewParticipants([]);
                }}
                className="text-2xl text-[#6f7d95] transition hover:text-[#23314a]"
              >
                ×
              </button>
            </div>

            <div className="max-h-[320px] space-y-2 overflow-y-auto rounded-2xl border border-[#dce3ee] p-3">
              {usersForDisplay.map((user) => {
                const isSelected = newParticipants.includes(user.id);
                return (
                  <button
                    key={`add-member-${user.id}`}
                    type="button"
                    onClick={() => toggleNewParticipant(user.id)}
                    className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition hover:bg-[#f7f9fc]"
                  >
                    <span
                      className={`h-5 w-5 rounded-full border ${
                        isSelected
                          ? "border-[#2f68f4] bg-[#2f68f4]"
                          : "border-[#2f68f4]"
                      }`}
                    />
                    {user.profilePicture ? (
                      <img
                        src={user.profilePicture}
                        alt={user.name}
                        className="h-10 w-10 rounded-full object-cover"
                      />
                    ) : (
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#eef2f7] text-[#607089]">
                        {user.initials}
                      </span>
                    )}
                    <span className="min-w-0">
                      <span className="block truncate font-semibold text-[#1f2a44]">
                        {user.name}
                      </span>
                      <span className="block truncate text-sm text-[#6f7d95]">
                        {user.email}
                      </span>
                    </span>
                  </button>
                );
              })}

              {!isLoading && usersForDisplay.length === 0 && (
                <p className="px-2 py-3 text-sm text-[#8a95a8]">No users found.</p>
              )}
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setTargetGroupChat(null);
                  setNewParticipants([]);
                }}
                className="rounded-xl border border-[#d8e0ec] px-5 py-2.5 text-sm font-semibold text-[#334258] transition hover:bg-[#f6f8fb]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={addParticipantsToGroup}
                disabled={isAddingParticipants || newParticipants.length === 0}
                className="rounded-xl bg-[#2f68f4] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#2457d6] disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isAddingParticipants ? "Adding..." : "Add Participants"}
              </button>
            </div>
          </div>
        </div>
      )}

      {isCreateGroupOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-3 md:px-4">
          <div className="max-h-[90vh] w-full max-w-[640px] overflow-y-auto rounded-2xl bg-white p-4 shadow-[0_20px_50px_rgba(15,23,42,0.25)] md:max-h-[88vh] md:p-8">
            <div className="mb-6 flex items-start justify-between">
              <div>
                <h3 className="text-2xl font-semibold text-[#1f2a44] md:text-[42px]">
                  Create Group Chat
                </h3>
                <p className="mt-1 text-sm text-[#6f7d95] md:text-2xl">
                  Name your group and select members to add.
                </p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="text-3xl text-[#6f7d95] transition hover:text-[#23314a]"
              >
                ×
              </button>
            </div>

            <div className="space-y-5">
              <div>
                <label className="mb-2 block text-xl font-semibold text-[#1f2a44] md:text-3xl">
                  Group Name
                </label>
                <input
                  value={groupName}
                  onChange={(event) => setGroupName(event.target.value)}
                  placeholder="e.g. Project Team"
                  className="w-full rounded-2xl border-2 border-[#2f68f4] px-4 py-2.5 text-base text-[#24324b] outline-none placeholder:text-[#94a0b4] md:py-3 md:text-2xl"
                />
              </div>

              <div>
                <p className="mb-2 text-xl font-semibold text-[#1f2a44] md:text-3xl">
                  Add Members
                </p>
                <div className="max-h-[240px] space-y-3 overflow-y-auto rounded-2xl border border-[#dce3ee] p-4">
                  {usersForDisplay.map((user) => {
                    const isSelected = selectedMembers.includes(user.id);
                    return (
                      <button
                        key={`member-${user.id}`}
                        type="button"
                        onClick={() => toggleMember(user.id)}
                        className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition hover:bg-[#f7f9fc]"
                      >
                        <span
                          className={`h-5 w-5 rounded-full border ${
                            isSelected
                              ? "border-[#2f68f4] bg-[#2f68f4]"
                              : "border-[#2f68f4]"
                          }`}
                        />
                        {user.profilePicture ? (
                          <img
                            src={user.profilePicture}
                            alt={user.name}
                            className="h-10 w-10 rounded-full object-cover"
                          />
                        ) : (
                          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#eef2f7] text-[#607089]">
                            {user.initials}
                          </span>
                        )}
                        <span className="min-w-0">
                          <span className="block truncate text-base font-semibold text-[#1f2a44] md:text-2xl">
                            {user.name}
                          </span>
                          <span className="block truncate text-xs text-[#6f7d95] md:text-lg">
                            {user.email}
                          </span>
                        </span>
                      </button>
                    );
                  })}

                  {!isLoading && usersForDisplay.length === 0 && (
                    <p className="px-2 py-3 text-sm text-[#8a95a8]">
                      No users found.
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2 md:gap-3">
              <button
                type="button"
                onClick={closeModal}
                className="rounded-xl border border-[#d8e0ec] px-4 py-2 text-sm font-semibold text-[#334258] transition hover:bg-[#f6f8fb] md:px-6 md:py-3 md:text-xl"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={createGroupConversation}
                disabled={
                  isCreatingGroup ||
                  !groupName.trim() ||
                  selectedMembers.length === 0
                }
                className="rounded-xl bg-[#7ea3f3] px-4 py-2 text-sm font-semibold text-white transition enabled:hover:bg-[#678ee8] disabled:cursor-not-allowed disabled:opacity-70 md:px-6 md:py-3 md:text-xl"
              >
                {isCreatingGroup ? "Creating..." : "Create Group"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
