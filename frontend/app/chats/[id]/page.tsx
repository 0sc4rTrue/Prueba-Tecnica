"use client";

import { useParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { ApiRequestError, eliminarMensaje, enviarMensaje, fetchChat, fetchMensajes } from "@/lib/api";
import type { Mensaje } from "@/lib/types";
import { ChatHeader } from "@/components/chat/ChatHeader";
import { MessageList } from "@/components/chat/MessageList";
import { MessageInput } from "@/components/chat/MessageInput";

export default function ChatPage() {
  const params = useParams<{ id: string }>();
  const chatId = params.id;
  const queryClient = useQueryClient();
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [banner, setBanner] = useState<string | null>(null);

  const chatQuery = useQuery({
    queryKey: ["chat", chatId],
    queryFn: () => fetchChat(chatId),
    retry: false,
  });

  const mensajesQuery = useQuery({
    queryKey: ["mensajes", chatId],
    queryFn: () => fetchMensajes(chatId),
  });

  const enviarMutation = useMutation({
    mutationFn: (contenido: string) => enviarMensaje(chatId, contenido),
    onSuccess: (nuevoMensaje) => {
      queryClient.setQueryData<Mensaje[]>(["mensajes", chatId], (old) =>
        old ? [...old, nuevoMensaje] : [nuevoMensaje]
      );
      setBanner(null);
    },
    onError: (err) => {
      setBanner(err instanceof ApiRequestError ? err.message : "No se pudo enviar el mensaje.");
    },
  });

  const eliminarMutation = useMutation({
    mutationFn: (id: number) => eliminarMensaje(id),
    onMutate: (id) => setDeletingId(id),
    onSuccess: (_data, id) => {
      queryClient.setQueryData<Mensaje[]>(["mensajes", chatId], (old) =>
        old ? old.filter((m) => m.id !== id) : old
      );
    },
    onError: (err) => {
      setBanner(err instanceof ApiRequestError ? err.message : "No se pudo eliminar el mensaje.");
    },
    onSettled: () => setDeletingId(null),
  });

  const chatNotFound =
    chatQuery.isError && chatQuery.error instanceof ApiRequestError && chatQuery.error.status === 404;

  return (
    <main className="mx-auto flex h-screen max-w-3xl flex-col bg-chat-panel sm:my-0">
      <ChatHeader chat={chatQuery.data} isLoading={chatQuery.isLoading} />

      <div className="min-h-0 flex-1 bg-chat-bg">
        {chatNotFound ? (
          <div className="flex h-full flex-col items-center justify-center gap-1 px-6 text-center">
            <p className="text-sm text-red-400">Este chat no existe.</p>
            <p className="text-xs text-chat-muted">Verifica el id en la URL, por ejemplo /chats/1.</p>
          </div>
        ) : (
          <MessageList
            isLoading={mensajesQuery.isLoading}
            isError={mensajesQuery.isError}
            errorMessage={
              mensajesQuery.error instanceof ApiRequestError ? mensajesQuery.error.message : undefined
            }
            mensajes={mensajesQuery.data}
            onRetry={() => mensajesQuery.refetch()}
            onDelete={(id) => eliminarMutation.mutate(id)}
            deletingId={deletingId}
          />
        )}
      </div>

      {banner && (
        <div className="border-t border-red-900/40 bg-red-950/40 px-4 py-2 text-center text-xs text-red-300">
          {banner}
        </div>
      )}

      {!chatNotFound && (
        <MessageInput
          onSend={(contenido) => enviarMutation.mutate(contenido)}
          isSending={enviarMutation.isPending}
        />
      )}
    </main>
  );
}
