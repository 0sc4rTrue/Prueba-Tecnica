import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

/**
 * Cloudflare Workers no soporta conexiones TCP crudas, por eso usamos el
 * driver HTTP de Neon (@neondatabase/serverless -> neon-http) en vez del
 * driver TCP tradicional de node-postgres. Cada request crea un cliente
 * ligero; Neon maneja el pooling del lado del servidor.
 */
export function getDb(databaseUrl: string) {
  const sql = neon(databaseUrl);
  return drizzle(sql, { schema });
}

export type Database = ReturnType<typeof getDb>;
