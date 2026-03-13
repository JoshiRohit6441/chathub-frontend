import imageExporter from "@/utils/imageConfig";
import Image from "next/image";
import { ChatSelection } from "./types";

type ChatHeaderProps = {
  chat: ChatSelection | null;
  onStartAudioCall: () => void;
  onStartVideoCall: () => void;
  onBack: () => void;
};

const getInitials = (name: string) => {
  const parts = name.trim().split(/\s+/);
  if (!parts.length) return "CH";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
};

export default function ChatHeader({
  chat,
  onStartAudioCall,
  onStartVideoCall,
  onBack,
}: ChatHeaderProps) {
  const name = chat?.name || "Select a chat";
  const status = !chat
    ? "No conversation selected"
    : chat.chatType === "group"
      ? "Group conversation"
      : chat.online
        ? "Online"
        : "Offline";

  return (
    <header className="flex h-16 items-center justify-between border-b border-[#e9edf4] bg-white px-3 md:h-20 md:px-6">
      <div className="flex items-center gap-2 md:gap-3">
        <button
          type="button"
          onClick={onBack}
          className="mr-1 flex h-8 w-8 items-center justify-center rounded-full text-xl text-[#7f8ba2] transition hover:bg-[#f3f6fb] md:hidden"
        >
          ←
        </button>
        {chat?.profilePicture ? (
          <img
            src={chat.profilePicture}
            alt={name}
            className="h-9 w-9 rounded-full object-cover md:h-10 md:w-10"
          />
        ) : (
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e9edf4] text-sm font-semibold text-[#606d85] md:h-10 md:w-10">
            {getInitials(name)}
          </div>
        )}
        <div className="min-w-0">
          <p className="truncate text-[15px] font-semibold text-[#24324b] md:text-[16px]">
            {name}
          </p>
          <p className="truncate text-xs text-[#7a869b] md:text-sm">{status}</p>
        </div>
      </div>

      <div className="flex items-center gap-1 md:gap-2">
        <button
          type="button"
          onClick={onStartAudioCall}
          disabled={!chat}
          className="flex h-8 w-8 items-center justify-center rounded-full text-[#7f8ba2] transition hover:bg-[#f3f6fb] md:h-9 md:w-9"
        >
          <Image src={imageExporter.phone_icon} alt="phone" width={16} height={16} />
        </button>
        <button
          type="button"
          onClick={onStartVideoCall}
          disabled={!chat}
          className="flex h-8 w-8 items-center justify-center rounded-full text-[#7f8ba2] transition hover:bg-[#f3f6fb] md:h-9 md:w-9"
        >
          <Image src={imageExporter.video_icon} alt="video" width={16} height={16} />
        </button>
        <button
          type="button"
          className="hidden h-9 w-9 items-center justify-center rounded-full text-lg text-[#7f8ba2] transition hover:bg-[#f3f6fb] md:flex"
        >
          ⋮
        </button>
      </div>
    </header>
  );
}
