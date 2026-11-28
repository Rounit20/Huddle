import React from "react";
import { AIAvatar, UserAvatar } from "./ChatBot";

const ChatBotMsgEl = ({ index, message, sender }) => {
  const isAI = sender === "AI";
  return (
    <div
      key={index}
      className={`flex ${isAI ? "justify-start" : "justify-end"} gap-2.5 text-sm w-full`}
    >
      {isAI && <AIAvatar />}
      <div
        className={`max-w-[85%] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm ${
          isAI
            ? "bg-[var(--bg-elevated)] border border-[var(--border-color)] text-[var(--text-primary)]"
            : "bg-[#E8001D] text-white shadow-sm"
        }`}
        suppressHydrationWarning
      >
        <span
          className={`block font-bold text-[11px] mb-1 ${
            isAI ? "text-[#E8001D]" : "text-white/80"
          }`}
        >
          {isAI ? "DevBot" : "You"}
        </span>
        <div className="whitespace-pre-wrap break-words leading-relaxed">{message}</div>
      </div>
      {!isAI && <UserAvatar />}
    </div>
  );
};

export default ChatBotMsgEl;
