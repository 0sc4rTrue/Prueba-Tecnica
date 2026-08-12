"use client";

import { useState } from "react";
import type { Mensaje } from "@/lib/types";
import { formatClockTime, formatMessageTime } from "@/lib/formatTime";

interface Props {
  mensaje: Mensaje;
  onDelete: (id: number) => void;
  isDeleting: boolean;
}

export function MessageBubble({ mensaje, onDelete, isDeleting }: Props) {
  const [confirming, setConfirming] = useState(false);
  const isOut = mensaje.direccion === "saliente";

  return (
    <div className={`group flex ${isOut ? "justify-end" : "justify-start"}`}>
      <div className={`relative max-w-[75%] sm:max-w-[60%] ${isDeleting ? "opacity-40" : ""}`}>
        <div
          title={formatClockTime(mensaje.createdAt)}
          className={`rounded-2xl px-3.5 py-2 text-sm shadow-sm ${
            isOut
              ? "rounded-br-sm bg-chat-bubbleOut text-white"
              : "rounded-bl-sm bg-chat-bubbleIn text-white"
          }`}
        >
          <p className="whitespace-pre-wrap break-words">{mensaje.contenido}</p>
          <span className="mt-1 block text-right text-[10px] text-white/50">
            {formatMessageTime(mensaje.createdAt)}
          </span>
        </div>

        {/* Botón de eliminar: aparece en hover, con confirmación inline */}
        <div
          className={`absolute top-1/2 -translate-y-1/2 ${
            isOut ? "-left-8" : "-right-8"
          } opacity-0 transition-opacity group-hover:opacity-100`}
        >
          {confirming ? (
            <div className="flex items-center gap-1 rounded-full bg-chat-panelLight px-1.5 py-1 shadow-lg">
              <button
                type="button"
                aria-label="Confirmar eliminación"
                disabled={isDeleting}
                onClick={() => onDelete(mensaje.id)}
                className="rounded-full px-1.5 text-xs font-medium text-red-400 hover:bg-red-400/10"
              >
                Sí
              </button>
              <button
                type="button"
                aria-label="Cancelar"
                onClick={() => setConfirming(false)}
                className="rounded-full px-1.5 text-xs text-chat-muted hover:bg-white/10"
              >
                No
              </button>
            </div>
          ) : (
            <button
              type="button"
              aria-label="Eliminar mensaje"
              onClick={() => setConfirming(true)}
              className="flex h-7 w-7 items-center justify-center rounded-full bg-chat-panelLight text-chat-muted shadow hover:text-red-400"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0-1 14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2L4 6h16Z" />
              </svg>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
