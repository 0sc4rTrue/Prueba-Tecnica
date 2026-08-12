import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";

export const empresas = pgTable("empresas", {
  id: serial("id").primaryKey(),
  nombre: text("nombre").notNull(),
});

export const chats = pgTable("chats", {
  id: serial("id").primaryKey(),
  empresaId: integer("empresa_id")
    .notNull()
    .references(() => empresas.id),
  nombre: text("nombre").notNull(), // nombre del contacto
  telefono: text("telefono").notNull(),
});

export const mensajes = pgTable("mensajes", {
  id: serial("id").primaryKey(),
  chatId: integer("chat_id")
    .notNull()
    .references(() => chats.id),
  contenido: text("contenido").notNull(),
  // 'entrante' (lo escribe el cliente) | 'saliente' (responde el negocio)
  direccion: text("direccion").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Empresa = typeof empresas.$inferSelect;
export type Chat = typeof chats.$inferSelect;
export type Mensaje = typeof mensajes.$inferSelect;
export type NuevoMensaje = typeof mensajes.$inferInsert;
