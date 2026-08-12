import type { Chat, Mensaje } from "./types";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export class ApiRequestError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiRequestError";
    this.status = status;
  }
}

function baseUrl() {
  if (!API_URL) {
    throw new ApiRequestError(
      "Falta configurar NEXT_PUBLIC_API_URL en las variables de entorno del frontend.",
      500
    );
  }
  return API_URL.replace(/\/$/, "");
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${baseUrl()}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...init?.headers,
      },
    });
  } catch {
    throw new ApiRequestError("No se pudo conectar con el servidor.", 0);
  }

  let data: any = null;
  try {
    data = await res.json();
  } catch {
    // respuesta sin body JSON (poco probable dado nuestro contrato)
  }

  if (!res.ok || data?.status === "error") {
    throw new ApiRequestError(data?.message ?? "Ocurrió un error inesperado.", res.status);
  }

  return data as T;
}

export function fetchChat(chatId: string) {
  return request<{ status: "success"; chat: Chat }>(`/chats/${chatId}`).then((d) => d.chat);
}

export function fetchMensajes(chatId: string) {
  return request<{ status: "success"; mensajes: Mensaje[] }>(`/chats/${chatId}/mensajes`).then(
    (d) => d.mensajes
  );
}

export function enviarMensaje(chatId: string, contenido: string) {
  return request<{ status: "success"; mensaje: Mensaje }>(`/chats/${chatId}/mensajes`, {
    method: "POST",
    body: JSON.stringify({ contenido }),
  }).then((d) => d.mensaje);
}

export function eliminarMensaje(id: number) {
  return request<{ status: "success"; message: string }>(`/mensajes/${id}`, {
    method: "DELETE",
  });
}
