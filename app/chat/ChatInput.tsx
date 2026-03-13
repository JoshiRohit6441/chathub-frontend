import { type KeyboardEvent, useEffect, useRef, useState } from "react";

type ChatInputProps = {
  disabled: boolean;
  onSend: (message: string) => void;
  onTypingStart: () => void;
  onTypingStop: () => void;
};

export default function ChatInput({
  disabled,
  onSend,
  onTypingStart,
  onTypingStop,
}: ChatInputProps) {
  const [message, setMessage] = useState("");
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    };
  }, []);

  const stopTypingWithDelay = () => {
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      onTypingStop();
    }, 900);
  };

  const handleInputChange = (value: string) => {
    setMessage(value);
    if (disabled) return;

    onTypingStart();
    stopTypingWithDelay();
  };

  const handleSend = () => {
    const trimmed = message.trim();
    if (!trimmed || disabled) return;

    onSend(trimmed);
    setMessage("");
    onTypingStop();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="border-t border-[#e9edf4] bg-white px-3 py-2.5 md:px-6 md:py-3">
      <div className="flex items-center gap-2 md:gap-3">
        <button
          type="button"
          className="flex h-8 w-8 items-center justify-center rounded-full text-base text-[#8a95a8] transition hover:bg-[#f3f6fb] md:h-9 md:w-9 md:text-lg"
        >
          📎
        </button>

        <div className="flex flex-1 items-center rounded-2xl border border-[#e7ebf2] bg-[#f7f9fc] px-3 py-2 md:px-4">
          <input
            value={message}
            onChange={(event) => handleInputChange(event.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={onTypingStop}
            disabled={disabled}
            placeholder="Type a message..."
            className="flex-1 bg-transparent text-sm text-[#617089] outline-none placeholder:text-[#a1acbf] disabled:cursor-not-allowed md:text-[15px]"
          />
          <button
            type="button"
            className="flex h-7 w-7 items-center justify-center rounded-full text-base text-[#9ba7ba] transition hover:bg-[#eef2f8] md:h-8 md:w-8 md:text-lg"
          >
            ☺
          </button>
        </div>

        <button
          type="button"
          onClick={handleSend}
          disabled={disabled || !message.trim()}
          className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#5f91ff] text-sm text-white shadow-[0_6px_14px_rgba(46,126,255,0.35)] transition hover:bg-[#4d83fd] md:h-10 md:w-10"
        >
          ➤
        </button>
      </div>
    </div>
  );
}
