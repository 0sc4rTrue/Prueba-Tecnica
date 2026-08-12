-- Ejecuta esto en el SQL editor de Neon (o vía psql) antes de correr la API.

CREATE TABLE IF NOT EXISTS empresas (
  id     SERIAL PRIMARY KEY,
  nombre TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS chats (
  id         SERIAL PRIMARY KEY,
  empresa_id INTEGER NOT NULL REFERENCES empresas(id),
  nombre     TEXT NOT NULL,
  telefono   TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS mensajes (
  id         SERIAL PRIMARY KEY,
  chat_id    INTEGER NOT NULL REFERENCES chats(id),
  contenido  TEXT NOT NULL,
  direccion  TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_mensajes_chat_id ON mensajes(chat_id);
CREATE INDEX IF NOT EXISTS idx_chats_empresa_id ON chats(empresa_id);
