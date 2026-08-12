"use client";

import { useState, type FormEvent, type KeyboardEvent } from "react";

interface Props {
  onSend: (contenido: string) => void;
  isSending: boolean;
  disabled?: boolean;
}

export function MessageInput({ onSend, isSending, disabled }: Props) {
  const [value, setValue] = useState("");
  const canSend = value.trim().length > 0 && !isSending && !disabled;

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const contenido = value.trim();
    if (!contenido) return; // validación básica en cliente: no enviar vacío
    onSend(contenido);
    setValue("");
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e as unknown as FormEvent);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex items-end gap-2 border-t border-chat-border bg-chat-panelLight px-3 py-3 sm:px-6"
    >
      <textarea
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        rows={1}
        placeholder="Escribe un mensaje"
        className="max-h-32 flex-1 resize-none rounded-2xl border border-chat-border bg-chat-panel px-4 py-2.5 text-sm text-white placeholder:text-chat-muted focus:outline-none focus:ring-1 focus:ring-chat-accent disabled:opacity-50"
      />
      <button
        type="submit"
        disabled={!canSend}
        aria-label="Enviar mensaje"
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-chat-accent text-black transition disabled:cursor-not-allowed disabled:opacity-40"
      >
        {isSending ? (
          <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 0 1 8-8V0C5.373 0 0 5.373 0 12h4Z" />
          </svg>
        ) : (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
            <path d="M2.01 21 23 12 2.01 3 2 10l15 2-15 2z" />
          </svg>
        )}
      </button>
    </form>
  );
}
