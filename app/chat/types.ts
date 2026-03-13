export type ChatType = "private" | "group";

export type ChatSelection = {
  id: string;
  name: string;
  subtitle?: string;
  chatType: ChatType;
  online?: boolean;
  profilePicture?: string | null;
  participantIds?: string[];
  peerId?: string;
};

export type ChatMessageItem = {
  id: string;
  chatId: string;
  senderId: string;
  senderName: string;
  content: string;
  createdAt: string;
};
