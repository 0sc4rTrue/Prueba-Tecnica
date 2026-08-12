import { Hono } from "hono";
import { cors } from "hono/cors";
import { and, asc, eq } from "drizzle-orm";
import { getDb } from "./db/client";
import { chats, mensajes } from "./db/schema";

type Bindings = {
  DATABASE_URL: string;
};

const app = new Hono<{ Bindings: Bindings }>();

// --- CORS: habilitado para que el frontend (Vercel) pueda consumir la API ---
app.use(
  "*",
  cors({
    origin: "*",
    allowMethods: ["GET", "POST", "DELETE", "OPTIONS"],
    allowHeaders: ["Content-Type"],
  })
);

// --- Helpers ---------------------------------------------------------------

/** Convierte un param de ruta a entero positivo, o null si no es numérico. */
function parseNumericParam(raw: string): number | null {
  if (!/^\d+$/.test(raw)) return null;
  const n = Number(raw);
  return Number.isSafeInteger(n) ? n : null;
}

function ok<T extends Record<string, unknown>>(data: T, status: 200 | 201 = 200) {
  return { body: { status: "success" as const, ...data }, status };
}

function fail(message: string, status: 400 | 404 | 500) {
  return { body: { status: "error" as const, message }, status };
}

// --- Rutas -------------------------------------------------------------

/**
 * GET /chats/:chatId/mensajes
 * Lista los mensajes de un chat, del más antiguo al más reciente.
 */
app.get("/chats/:chatId/mensajes", async (c) => {
  try {
    const chatId = parseNumericParam(c.req.param("chatId"));
    if (chatId === null) {
      const { body, status } = fail("El chatId debe ser numérico", 400);
      return c.json(body, status);
    }

    const db = getDb(c.env.DATABASE_URL);

    const chat = await db.select({ id: chats.id }).from(chats).where(eq(chats.id, chatId)).limit(1);
    if (chat.length === 0) {
      const { body, status } = fail("El chat no existe", 404);
      return c.json(body, status);
    }

    const rows = await db
      .select()
      .from(mensajes)
      .where(eq(mensajes.chatId, chatId))
      .orderBy(asc(mensajes.createdAt));

    const { body, status } = ok({ mensajes: rows });
    return c.json(body, status);
  } catch (err) {
    console.error("GET /chats/:chatId/mensajes", err);
    const { body, status } = fail("Error interno del servidor", 500);
    return c.json(body, status);
  }
});

/**
 * POST /chats/:chatId/mensajes
 * Crea un mensaje. Body: { contenido: string }.
 * La dirección la fija siempre el servidor como 'saliente'.
 */
app.post("/chats/:chatId/mensajes", async (c) => {
  try {
    const chatId = parseNumericParam(c.req.param("chatId"));
    if (chatId === null) {
      const { body, status } = fail("El chatId debe ser numérico", 400);
      return c.json(body, status);
    }

    let payload: unknown;
    try {
      payload = await c.req.json();
    } catch {
      const { body, status } = fail("El cuerpo debe ser JSON válido", 400);
      return c.json(body, status);
    }

    const contenidoRaw = (payload as { contenido?: unknown } | null)?.contenido;
    const contenido = typeof contenidoRaw === "string" ? contenidoRaw.trim() : "";
    if (!contenido) {
      const { body, status } = fail("El contenido es requerido", 400);
      return c.json(body, status);
    }

    const db = getDb(c.env.DATABASE_URL);

    const chat = await db.select({ id: chats.id }).from(chats).where(eq(chats.id, chatId)).limit(1);
    if (chat.length === 0) {
      const { body, status } = fail("El chat no existe", 404);
      return c.json(body, status);
    }

    const [nuevoMensaje] = await db
      .insert(mensajes)
      .values({
        chatId,
        contenido,
        direccion: "saliente", // nunca se confía en el cliente para este campo
      })
      .returning();

    const { body, status } = ok({ mensaje: nuevoMensaje }, 201);
    return c.json(body, status);
  } catch (err) {
    console.error("POST /chats/:chatId/mensajes", err);
    const { body, status } = fail("Error interno del servidor", 500);
    return c.json(body, status);
  }
});

/**
 * DELETE /mensajes/:id
 * Elimina un mensaje.
 */
app.delete("/mensajes/:id", async (c) => {
  try {
    const id = parseNumericParam(c.req.param("id"));
    if (id === null) {
      const { body, status } = fail("El id debe ser numérico", 400);
      return c.json(body, status);
    }

    const db = getDb(c.env.DATABASE_URL);

    const existente = await db.select({ id: mensajes.id }).from(mensajes).where(eq(mensajes.id, id)).limit(1);
    if (existente.length === 0) {
      const { body, status } = fail("El mensaje no existe", 404);
      return c.json(body, status);
    }

    await db.delete(mensajes).where(eq(mensajes.id, id));

    const { body, status } = ok({ message: "Mensaje eliminado" });
    return c.json(body, status);
  } catch (err) {
    console.error("DELETE /mensajes/:id", err);
    const { body, status } = fail("Error interno del servidor", 500);
    return c.json(body, status);
  }
});

/**
 * GET /chats/:chatId
 * Extra (no pedido explícitamente): datos básicos del chat (nombre, teléfono)
 * para poder pintar el encabezado de la conversación en el frontend, en vez
 * de hardcodear esa información en la UI.
 */
app.get("/chats/:chatId", async (c) => {
  try {
    const chatId = parseNumericParam(c.req.param("chatId"));
    if (chatId === null) {
      const { body, status } = fail("El chatId debe ser numérico", 400);
      return c.json(body, status);
    }

    const db = getDb(c.env.DATABASE_URL);
    const [chat] = await db.select().from(chats).where(eq(chats.id, chatId)).limit(1);
    if (!chat) {
      const { body, status } = fail("El chat no existe", 404);
      return c.json(body, status);
    }

    const { body, status } = ok({ chat });
    return c.json(body, status);
  } catch (err) {
    console.error("GET /chats/:chatId", err);
    const { body, status } = fail("Error interno del servidor", 500);
    return c.json(body, status);
  }
});

app.get("/", (c) => c.json({ status: "success", message: "chat-backend up" }));

app.notFound((c) => c.json({ status: "error", message: "Ruta no encontrada" }, 404));

export default app;
