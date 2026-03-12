"use client";

import { Send } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useAuthStore } from "@/hooks/use-auth-store";
import { useRooms } from "../hooks/use-rooms";
import type { ChatMessage } from "../types";

function MessageBubble({
  message,
  isOwn,
}: {
  message: ChatMessage;
  isOwn: boolean;
}) {
  if (message.messageType === "system") {
    return (
      <div className="py-1 text-center text-white/30 text-xs">
        {message.content}
      </div>
    );
  }

  return (
    <div className={`flex gap-2 ${isOwn ? "flex-row-reverse" : ""}`}>
      {/* Avatar */}
      {!isOwn && (
        <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-white/15 text-[10px] text-white/70">
          {message.nickname?.charAt(0).toUpperCase() ?? "?"}
        </div>
      )}

      {/* Content */}
      <div
        className={`max-w-[75%] rounded-xl px-3 py-1.5 ${
          isOwn ? "bg-white/20 text-white" : "bg-white/8 text-white/90"
        }`}
      >
        {!isOwn && (
          <div className="mb-0.5 font-medium text-[10px] text-white/50">
            {message.nickname}
          </div>
        )}
        <div className="text-sm leading-relaxed">{message.content}</div>
        <div className="mt-0.5 text-[10px] text-white/30">
          {new Date(message.createdAt).toLocaleTimeString("en", {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </div>
      </div>
    </div>
  );
}

export function RoomChat() {
  const userId = useAuthStore((s) => s.user?.id);
  const { messages, isLoadingMessages, sendMessage } = useRooms();
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when messages change
  const messageCount = messages.length;
  // biome-ignore lint/correctness/useExhaustiveDependencies: scroll on new messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messageCount]);

  const handleSend = () => {
    if (!input.trim()) return;
    sendMessage(input);
    setInput("");
  };

  return (
    <div className="flex h-full flex-col">
      {/* Messages */}
      <div
        ref={scrollRef}
        className="scrollbar-thin scrollbar-track-transparent scrollbar-thumb-white/20 flex-1 space-y-2 overflow-y-auto p-3"
      >
        {isLoadingMessages ? (
          <p className="py-4 text-center text-white/30 text-xs">
            Loading messages...
          </p>
        ) : messages.length === 0 ? (
          <p className="py-4 text-center text-white/30 text-xs">
            No messages yet. Say hi!
          </p>
        ) : (
          messages.map((msg) => (
            <MessageBubble
              key={msg.id}
              message={msg}
              isOwn={msg.userId === userId}
            />
          ))
        )}
      </div>

      {/* Input */}
      <div className="border-white/10 border-t p-2">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="Type a message..."
            className="h-9 flex-1 rounded-lg border-0 bg-white/8 px-3 text-sm text-white placeholder:text-white/40 focus:outline-none"
          />
          <button
            type="button"
            onClick={handleSend}
            disabled={!input.trim()}
            className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-white/10 text-white transition-colors hover:bg-white/20 disabled:opacity-30"
          >
            <Send className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
