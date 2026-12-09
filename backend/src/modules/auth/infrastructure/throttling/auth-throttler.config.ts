import { ThrottlerModuleOptions } from '@nestjs/throttler';

// Límite por IP para las rutas de /auth: 10 solicitudes por minuto en cada ruta (valor por defecto).
// Se puede cambiar con AUTH_THROTTLE_LIMIT en el .env (por ejemplo, en el entorno de tests de integración).
export const AUTH_THROTTLE_LIMIT_POR_DEFECTO = 10;

export function authThrottlerOptions(limit: number = AUTH_THROTTLE_LIMIT_POR_DEFECTO): ThrottlerModuleOptions {
  return {
    throttlers: [{ ttl: 60_000, limit }],
    errorMessage: 'Demasiados intentos. Probá de nuevo en un minuto.'
  };
}

export const AUTH_THROTTLER_OPTIONS: ThrottlerModuleOptions = authThrottlerOptions();
