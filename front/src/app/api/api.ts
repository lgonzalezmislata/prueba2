/** URL base del servidor del back. */
export const API_BASE_URL = 'http://localhost:8080';

const MENSAJE_SIN_CONEXION = 'No se puede conectar con el servidor.';
const MENSAJE_GENERICO = 'Ha ocurrido un error inesperado.';

/**
 * Monta la URL de un endpoint: `apiUrl('comunidades-autonomas', 10)` devuelve
 * `http://localhost:8080/comunidades-autonomas/10`. Es la única función que escribe URLs.
 */
export function apiUrl(ruta: string, ...segmentos: (string | number)[]): string {
  const limpia = (parte: string) => parte.replace(/^\/+|\/+$/g, '');
  const partes = [limpia(ruta), ...segmentos.map((s) => encodeURIComponent(String(s)))];
  return [API_BASE_URL, ...partes.filter((parte) => parte !== '')].join('/');
}

/** Saca los mensajes de una respuesta de error del back (`{"mensajes": ["..."]}`). */
export function mensajesError(error: unknown): string[] {
  const cuerpo = (error as { error?: unknown } | null | undefined)?.error;
  const mensajes = (cuerpo as { mensajes?: unknown } | null | undefined)?.mensajes;
  if (Array.isArray(mensajes) && mensajes.length > 0 && mensajes.every((m) => typeof m === 'string')) {
    return mensajes as string[];
  }
  const status = (error as { status?: unknown } | null | undefined)?.status;
  return [status === 0 ? MENSAJE_SIN_CONEXION : MENSAJE_GENERICO];
}
