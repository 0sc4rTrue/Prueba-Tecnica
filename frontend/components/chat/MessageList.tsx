"use client";

import { useEffect, useRef } from "react";
import type { Mensaje } from "@/lib/types";
import { MessageBubble } from "./MessageBubble";

interface Props {
  isLoading: boolean;
  isError: boolean;
  errorMessage?: string;
  mensajes: Mensaje[] | undefined;
  onRetry: () => void;
  onDelete: (id: number) => void;
  deletingId: number | null;
}

function LoadingSkeleton() {
  return (
    <div className="flex flex-col gap-3 px-4 py-6">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className={`flex ${i % 2 === 0 ? "justify-start" : "justify-end"}`}>
          <div
            className="h-10 w-1/2 max-w-xs animate-pulse rounded-2xl bg-chat-border"
            style={{ animationDelay: `${i * 100}ms` }}
          />
        </div>
      ))}
    </div>
  );
}

export function MessageList({
  isLoading,
  isError,
  errorMessage,
  mensajes,
  onRetry,
  onDelete,
  deletingId,
}: Props) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isLoading && mensajes?.length) {
      bottomRef.current?.scrollIntoView({ block: "end" });
    }
  }, [isLoading, mensajes?.length]);

  if (isLoading) {
    return <LoadingSkeleton />;
  }

  if (isError) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center">
        <p className="text-sm text-red-400">
          {errorMessage ?? "No se pudieron cargar los mensajes."}
        </p>
        <button
          type="button"
          onClick={onRetry}
          className="rounded-full bg-chat-panelLight px-4 py-2 text-xs font-medium text-white hover:bg-chat-border"
        >
          Reintentar
        </button>
      </div>
    );
  }

  if (!mensajes || mensajes.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2 px-6 text-center">
        <p className="text-sm text-chat-muted">Aún no hay mensajes</p>
        <p className="text-xs text-chat-muted/70">Escribe algo abajo para iniciar la conversación.</p>
      </div>
    );
  }

  return (
    <div className="chat-scroll flex h-full flex-col gap-1.5 overflow-y-auto px-4 py-4 sm:px-8">
      {mensajes.map((m) => (
        <MessageBubble key={m.id} mensaje={m} onDelete={onDelete} isDeleting={deletingId === m.id} />
      ))}
      <div ref={bottomRef} />
    </div>
  );
}
