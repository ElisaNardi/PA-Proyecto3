import { ThrottlerModuleOptions } from '@nestjs/throttler';

// Límite por IP para las rutas de /auth: 10 solicitudes por minuto en cada ruta.
export const AUTH_THROTTLER_OPTIONS: ThrottlerModuleOptions = {
  throttlers: [{ ttl: 60_000, limit: 10 }],
  errorMessage: 'Demasiados intentos. Probá de nuevo en un minuto.'
};
