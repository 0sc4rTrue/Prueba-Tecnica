import { differenceInHours, differenceInMinutes, format } from "date-fns";
import { es } from "date-fns/locale";

/**
 * "hace 2 min" / "hace 3 horas" para mensajes recientes (<24h),
 * y "12 ago, 14:30" para mensajes más antiguos.
 */
export function formatMessageTime(iso: string): string {
  const date = new Date(iso);
  const now = new Date();

  const minutes = differenceInMinutes(now, date);
  if (minutes < 1) return "ahora mismo";
  if (minutes < 60) return `hace ${minutes} min`;

  const hours = differenceInHours(now, date);
  if (hours < 24) return `hace ${hours} ${hours === 1 ? "hora" : "horas"}`;

  return format(date, "d MMM, HH:mm", { locale: es });
}

/** Solo la hora, para el tooltip al hacer hover ("14:30"). */
export function formatClockTime(iso: string): string {
  return format(new Date(iso), "HH:mm");
}
