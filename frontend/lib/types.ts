export type Direccion = "entrante" | "saliente";

export interface Mensaje {
  id: number;
  chatId: number;
  contenido: string;
  direccion: Direccion;
  createdAt: string;
}

export interface Chat {
  id: number;
  empresaId: number;
  nombre: string;
  telefono: string;
}

export interface ApiError {
  status: "error";
  message: string;
}
