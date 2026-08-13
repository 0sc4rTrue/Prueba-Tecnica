# Prueba Técnica — Mensajes de Chat

Módulo full-stack (Hono + Cloudflare Workers, Neon + Drizzle, Next.js + React Query) para ver y responder mensajes de un chat, estilo WhatsApp.

## URLs desplegadas

- **API:** https://chat-backend.oavo.workers.dev
- **Frontend:** https://prueba-tecnica-rho-livid.vercel.app
- **Chat de ejemplo:** https://prueba-tecnica-rho-livid.vercel.app/chats/1

## Endpoints

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/chats/:chatId/mensajes` | Lista mensajes del chat, orden cronológico |
| POST | `/chats/:chatId/mensajes` | Crea un mensaje (`{ contenido }`), `direccion` siempre `'saliente'` |
| DELETE | `/mensajes/:id` | Elimina un mensaje |
| GET | `/chats/:chatId` | Extra: nombre/teléfono del contacto, para el header |

Respuestas: `{ status: "success", ... }` / `{ status: "error", message: "..." }`.

## Cómo correr en local

### 1. Base de datos (Neon)
1. Crea un proyecto en [neon.tech](https://neon.tech/) y copia el `DATABASE_URL`.
2. Ejecuta `backend/schema.sql` en el SQL editor de Neon.
3. Ejecuta `backend/seed.sql` para tener datos de ejemplo (`/chats/1`).

### 2. Backend
```bash
cd backend
npm install
cp .dev.vars.example .dev.vars   # pega tu DATABASE_URL real ahí
npm run dev                      # http://localhost:8787
```

### 3. Frontend
```bash
cd frontend
npm install
cp .env.local.example .env.local   # NEXT_PUBLIC_API_URL=http://localhost:8787
npm run dev                        # http://localhost:3000
```

Abre `http://localhost:3000/chats/1`.

## Variables de entorno

| Variable | Dónde se define | Descripción |
|---|---|---|
| `DATABASE_URL` | `.dev.vars` (local) / `wrangler secret put DATABASE_URL` (producción) | Connection string de Neon |
| `NEXT_PUBLIC_API_URL` | `.env.local` (local) / variable de entorno en Vercel (producción) | URL base de la API, nunca hardcodeada |

## Decisiones de diseño

- **`neon-http`** en vez de driver TCP: Cloudflare Workers no soporta sockets TCP, así que uso el driver HTTP de Neon (`drizzle-orm/neon-http`).
- **`GET /chats/:chatId`** (extra, no pedido): necesario para mostrar nombre/teléfono en el header sin hardcodearlo.
- **Confirmación de borrado inline** (no `confirm()` nativo): botón que cambia a "¿Sí/No", más integrado al estilo del chat.
- **Sin `drizzle-kit`**: el schema se aplica una sola vez con `schema.sql` plano; para el tamaño de esta prueba no aportaba valor extra.
- **Node 22 + npm** (no Bun): el código no tiene nada Bun-específico, debería funcionar igual con `bun install`.
