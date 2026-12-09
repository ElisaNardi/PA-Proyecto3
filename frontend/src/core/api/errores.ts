import axios from 'axios';

export const MENSAJE_SIN_CONEXION = 'No se pudo conectar con el servidor.';
export const MENSAJE_ERROR_INESPERADO = 'Ocurrió un error inesperado. Intentá de nuevo.';
export const MENSAJE_SIN_PERMISO = 'No tenés permiso para realizar esta acción.';
export const MENSAJE_SESION_EXPIRADA = 'Tu sesión expiró. Iniciá sesión nuevamente.';

// Mensajes genéricos en inglés de Nest/Express que no le sirven al usuario.
const GENERICOS_BACKEND = new Set([
  'forbidden resource',
  'forbidden',
  'internal server error',
  'unauthorized',
  'bad request',
  'not found',
  'conflict',
  'too many requests',
  'service unavailable',
  'bad gateway',
  'gateway timeout',
]);

// Express/Nest para rutas que no existen: "Cannot GET /algo".
const RUTA_INEXISTENTE = /^Cannot (GET|POST|PUT|PATCH|DELETE)\s/;

// Mensajes crudos de axios/JS que nunca se muestran tal cual.
const CRUDOS_CLIENTE = /^(request failed with status code|network error|timeout of|canceled|failed to fetch|socket hang up)/i;

function sinPuntoFinal(texto: string): string {
  return texto.trim().replace(/\.+$/, '');
}

/** `message` del backend: string o arreglo (ValidationPipe). Sin duplicados y legible. */
function mensajeDelBackend(data: unknown): string | null {
  if (typeof data !== 'object' || data === null || !('message' in data)) return null;
  const { message } = data as { message: unknown };
  const lista = (Array.isArray(message) ? message : [message])
    .filter((m): m is string => typeof m === 'string' && m.trim() !== '');
  const unicos = [...new Set(lista.map((m) => m.trim()))];
  if (unicos.length === 0) return null;
  if (unicos.length === 1) return unicos[0];
  // Varios mensajes: cada uno en su oración.
  return `${unicos.map(sinPuntoFinal).join('. ')}.`;
}

function mensajePorEstado(status: number): string {
  if (status === 401) return MENSAJE_SESION_EXPIRADA;
  if (status === 403) return MENSAJE_SIN_PERMISO;
  if (status === 404) return 'No se encontró lo que buscabas.';
  if (status === 429) return 'Hiciste demasiados intentos. Esperá un momento e intentá de nuevo.';
  if (status >= 500) return MENSAJE_ERROR_INESPERADO;
  return 'No se pudo completar la acción. Revisá los datos e intentá de nuevo.';
}

/**
 * Único punto para convertir cualquier error en un mensaje legible para el usuario.
 * El backend responde `{ message, statusCode }` (message puede ser string o arreglo).
 * Nunca devuelve el mensaje crudo de axios ni los genéricos en inglés.
 */
export function getApiErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    // Sin respuesta: red caída, CORS, servidor apagado o timeout.
    if (!error.response) return MENSAJE_SIN_CONEXION;

    const { status, data } = error.response;
    if (status >= 500) return MENSAJE_ERROR_INESPERADO;

    const mensaje = mensajeDelBackend(data);
    if (mensaje && !GENERICOS_BACKEND.has(mensaje.trim().toLowerCase()) && !RUTA_INEXISTENTE.test(mensaje)) return mensaje;
    return mensajePorEstado(status);
  }
  if (error instanceof Error && error.message && !CRUDOS_CLIENTE.test(error.message)) {
    return error.message;
  }
  return MENSAJE_ERROR_INESPERADO;
}
