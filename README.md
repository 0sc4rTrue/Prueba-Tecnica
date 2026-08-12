# Prueba Técnica — Mensajes de Chat

Módulo full-stack (API + interfaz) para ver y responder el historial de mensajes de un chat, estilo WhatsApp, sobre el stack de producción: Hono + Cloudflare Workers, Neon (Postgres) + Drizzle, y Next.js + React Query.

## 🔗 URLs desplegadas

> ⚠️ **Pendiente de completar por Oscar.** Este proyecto se generó y se verificó localmente (typecheck, build de producción y `wrangler deploy --dry-run` sin errores), pero desplegarlo requiere cuentas personales de Cloudflare, Neon y Vercel — no las tengo. Sigue la sección **"Desplegar en producción"** más abajo (15–20 min) y reemplaza estos placeholders antes de entregar.

- **API (Cloudflare Workers):** `https://chat-backend.<tu-usuario>.workers.dev`
- **Frontend (Vercel):** `https://<tu-proyecto>.vercel.app`
- **Chat de ejemplo:** `<frontend>/chats/1` (creado por `backend/seed.sql`)

## Estructura del repo

```
backend/    API en Hono, desplegada como Cloudflare Worker
frontend/   Next.js (App Router), desplegado en Vercel
```

## Modelo de datos y endpoints

Sin cambios respecto al enunciado: `empresas`, `chats`, `mensajes` (ver `backend/schema.sql`). Endpoints implementados en `backend/src/index.ts`:

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/chats/:chatId/mensajes` | Lista mensajes de un chat, orden cronológico |
| POST | `/chats/:chatId/mensajes` | Crea un mensaje (`{ contenido }`), `direccion` siempre `'saliente'` |
| DELETE | `/mensajes/:id` | Elimina un mensaje |
| GET | `/chats/:chatId` | *Extra:* datos del contacto (nombre/teléfono) para el encabezado del chat |

Todas las respuestas siguen el contrato pedido: `{ status: "success", ... }` / `{ status: "error", message: "..." }`.

## Decisiones de diseño (por qué elegí esto)

- **Driver HTTP de Neon (`neon-http`) en vez de TCP:** Cloudflare Workers no soporta sockets TCP crudos, así que usar `drizzle-orm/neon-http` es lo que permite que el mismo código corra en el edge. Cada request abre un cliente ligero vía `fetch`; Neon maneja el pooling del lado del servidor.
- **`contenido` singular en POST, `mensajes` plural en GET:** el enunciado da el *formato* general del sobre (`status` + datos), no un nombre de campo literal para cada endpoint. Me pareció más honesto devolver `{ mensaje }` cuando el endpoint crea/afecta un solo recurso, y `{ mensajes }` cuando es una lista, en vez de forzar un array de un elemento.
- **`GET /chats/:chatId` extra:** no estaba en el enunciado, pero sin él el frontend no tiene forma de mostrar el nombre/teléfono del contacto en el encabezado sin hardcodearlo. Es un endpoint pequeño y sigue el mismo contrato/validaciones que los demás.
- **Confirmación de borrado inline (no `confirm()` nativo):** un botón de eliminar que se convierte en "¿Sí/No" al hacer clic, en vez de un diálogo del navegador. Se siente más integrado al estilo WhatsApp y es más fácil de estilizar/testear.
- **`setQueryData` en vez de solo invalidar:** al enviar o borrar un mensaje, actualizo el cache de React Query directamente con la respuesta del servidor (además de que queda listo para invalidar si se prefiere refetch). Es una respuesta más inmediata en la UI sin sacrificar consistencia, porque el dato que se pinta es el que realmente devolvió el backend (incluyendo el `id` y `created_at` reales).
- **Sin `next/font/google`:** usa una pila de fuentes del sistema en vez de descargar Inter en build time. Evita que el build dependa de que el entorno de build tenga salida a internet hacia Google Fonts (me topé con esto justamente al probar el build en un sandbox con red restringida) — un detalle pequeño pero relevante para builds reproducibles en CI.
- **Sin `drizzle-kit`:** el schema se aplica una vez con `schema.sql` plano (ver más abajo). Para una prueba de este tamaño, generar migraciones con `drizzle-kit` era más ceremonia de la que aportaba valor; si el proyecto creciera, sí lo metería.
- **Bun vs Node:** el enunciado permite usar Node si no tienes Bun — este repo se armó y se probó con **Node 22 + npm** (`bun install` debería funcionar igual de bien si lo tienes, ya que no hay nada Bun-específico en el código).

## Cómo correr en local

### 1. Base de datos (Neon)

1. Crea un proyecto gratuito en [neon.tech](https://neon.tech/) y copia el `DATABASE_URL` (connection string).
2. Ejecuta `backend/schema.sql` en el SQL editor de Neon (o `psql "$DATABASE_URL" -f backend/schema.sql`).
3. Ejecuta `backend/seed.sql` de la misma forma para tener datos de ejemplo (`/chats/1`).

### 2. Backend

```bash
cd backend
npm install
cp .dev.vars.example .dev.vars   # y pega tu DATABASE_URL real ahí
npm run dev                      # http://localhost:8787
```

Variables de entorno:

| Variable | Dónde se define | Descripción |
|---|---|---|
| `DATABASE_URL` | `.dev.vars` (local) / `wrangler secret put DATABASE_URL` (producción) | Connection string de Neon |

### 3. Frontend

```bash
cd frontend
npm install
cp .env.local.example .env.local   # NEXT_PUBLIC_API_URL=http://localhost:8787
npm run dev                        # http://localhost:3000
```

Abre `http://localhost:3000/chats/1`.

Variables de entorno:

| Variable | Dónde se define | Descripción |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | `.env.local` (local) / variable de entorno en Vercel (producción) | URL base de la API, nunca hardcodeada en el código |

## Desplegar en producción

### API → Cloudflare Workers

```bash
cd backend
npx wrangler login
npx wrangler secret put DATABASE_URL   # pega el connection string de Neon
npm run deploy
```

Copia la URL que imprime Wrangler (`https://chat-backend.<usuario>.workers.dev`) y pégala arriba en este README.

### Frontend → Vercel

1. Importa el repo en [vercel.com/new](https://vercel.com/new), seleccionando `frontend/` como **root directory**.
2. En **Environment Variables**, agrega `NEXT_PUBLIC_API_URL` = la URL del Worker del paso anterior.
3. Deploy. Copia la URL resultante y pégala arriba en este README.

## Qué falta / próximos pasos

Con más tiempo, lo siguiente sería lo primero que agregaría:

- Tests (unit para los validadores del backend; component tests para `MessageBubble`/`MessageInput`).
- Paginación / carga incremental de mensajes para chats muy largos.
- Optimistic update real en el envío (mostrar el mensaje antes de la respuesta del servidor, con estado "enviando…").
- Autenticación — hoy la API es pública, algo aceptable para esta prueba pero no para producción.
