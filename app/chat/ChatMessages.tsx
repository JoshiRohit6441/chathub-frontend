import { ChatMessageItem, ChatSelection } from "./types";

type ChatMessagesProps = {
  chat: ChatSelection | null;
  messages: ChatMessageItem[];
  currentUserId?: string;
  isTyping: boolean;
  isLoading: boolean;
};

const formatTime = (isoDate: string) =>
  new Date(isoDate).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

const formatDay = (isoDate: string) =>
  new Date(isoDate).toLocaleDateString([], {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

export default function ChatMessages({
  chat,
  messages,
  currentUserId,
  isTyping,
  isLoading,
}: ChatMessagesProps) {
  if (!chat) {
    return (
      <section className="flex h-full w-full items-center justify-center bg-[#f8f9fc]">
        <p className="text-sm text-[#8a95a8]">
          Select a chat from sidebar to view messages.
        </p>
      </section>
    );
  }

  return (
    <section className="mx-auto flex h-full w-full max-w-5xl flex-col bg-[#f8f9fc] px-3 py-4 md:px-8 md:py-6">
      {isLoading ? (
        <p className="text-sm text-[#8a95a8]">Loading messages...</p>
      ) : (
        <>
          {messages.length > 0 && (
            <div className="mb-6 flex justify-center">
              <span className="rounded-full bg-[#eef1f6] px-4 py-1 text-xs font-medium text-[#8a95a8]">
                {formatDay(messages[0].createdAt)}
              </span>
            </div>
          )}

          <div className="space-y-3 md:space-y-4">
            {messages.map((message) => {
              const isSent = message.senderId === currentUserId;

              return (
                <div
                  key={message.id}
                  className={isSent ? "flex justify-end" : "flex"}
                >
                  <div
                    className={`max-w-[540px] ${isSent ? "items-end" : "items-start"} flex flex-col`}
                  >
                    {!isSent && (
                      <span className="mb-1 text-xs text-[#8a95a8]">
                        {message.senderName}
                      </span>
                    )}
                    <div
                      className={`rounded-2xl px-4 py-2.5 text-sm leading-normal shadow-[0_1px_2px_rgba(34,41,57,0.06)] md:px-5 md:py-3 md:text-[15px] md:leading-[1.6] ${
                        isSent
                          ? "rounded-br-md bg-[#2e7eff] text-white"
                          : "rounded-bl-md bg-white text-[#2c3a51]"
                      }`}
                    >
                      {message.content}
                    </div>
                    <span className="mt-1 text-xs text-[#9aa4b6]">
                      {formatTime(message.createdAt)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {messages.length === 0 && (
            <p className="text-sm text-[#8a95a8]">No messages yet.</p>
          )}
        </>
      )}

      {isTyping && (
        <div className="mt-6 flex items-center gap-3">
          <div className="rounded-full bg-white px-4 py-2 shadow-[0_1px_2px_rgba(34,41,57,0.08)]">
            <div className="flex items-center gap-1">
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#9aa4b6]" />
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#9aa4b6] [animation-delay:120ms]" />
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#9aa4b6] [animation-delay:220ms]" />
            </div>
          </div>
          <p className="text-sm text-[#8994a8]">{chat.name} is typing...</p>
        </div>
      )}
    </section>
  );
}
