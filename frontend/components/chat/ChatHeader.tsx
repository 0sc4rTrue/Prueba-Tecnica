"use client";

import type { Chat } from "@/lib/types";

function initials(nombre: string) {
  return nombre
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

export function ChatHeader({ chat, isLoading }: { chat: Chat | undefined; isLoading: boolean }) {
  return (
    <header className="flex items-center gap-3 border-b border-chat-border bg-chat-panelLight px-4 py-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-chat-accent/20 text-sm font-semibold text-chat-accent">
        {isLoading ? "" : initials(chat?.nombre ?? "?")}
      </div>
      <div className="min-w-0">
        {isLoading ? (
          <>
            <div className="h-4 w-32 animate-pulse rounded bg-chat-border" />
            <div className="mt-1.5 h-3 w-24 animate-pulse rounded bg-chat-border" />
          </>
        ) : (
          <>
            <p className="truncate text-sm font-medium text-white">{chat?.nombre ?? "Chat"}</p>
            <p className="truncate text-xs text-chat-muted">{chat?.telefono}</p>
          </>
        )}
      </div>
    </header>
  );
}
