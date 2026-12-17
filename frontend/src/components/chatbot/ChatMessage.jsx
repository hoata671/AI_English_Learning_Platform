import { memo } from "react";

import { cleanAIText } from "./textFormat";

function formatTime(timestamp) {
  return new Intl.DateTimeFormat("en", {
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(timestamp));
}

function ChatMessage({ message }) {
  const isUser = message.role === "user";
  const content = isUser ? message.content : cleanAIText(message.content);

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[86%] overflow-hidden rounded-2xl px-4 py-3 text-sm leading-6 shadow-sm ${
          isUser ? "bg-sidebar text-white" : "border border-line bg-white text-ink"
        }`}
      >
        <p className="whitespace-pre-line break-words">{content}</p>
        <p className={`mt-2 text-[10px] font-semibold ${isUser ? "text-white/60" : "text-muted"}`}>
          {formatTime(message.timestamp)}
        </p>
      </div>
    </div>
  );
}

export default memo(ChatMessage);
