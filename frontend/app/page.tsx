import Link from "next/link";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-chat-bg px-4 text-center">
      <h1 className="text-2xl font-semibold text-white">Módulo de Mensajes de Chat</h1>
      <p className="max-w-md text-sm text-chat-muted">
        Prueba técnica — panel de conversación estilo WhatsApp para el equipo de atención.
      </p>
      <Link
        href="/chats/1"
        className="mt-2 rounded-full bg-chat-accent px-5 py-2.5 text-sm font-medium text-black transition hover:brightness-110"
      >
        Abrir chat de ejemplo (#1)
      </Link>
    </main>
  );
}
