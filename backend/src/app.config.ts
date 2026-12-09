import type { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { NestExpressApplication } from '@nestjs/platform-express';
import helmet from 'helmet';

import { AppExceptionFilter } from './shared/filters';
import { AppValidationPipe } from './shared/pipes';

/**
 * Configuración HTTP de la app (helmet, prefijo /api, CORS, pipes y filtro globales).
 * La usan main.ts y los tests de integración, para probar siempre la misma configuración que corre en producción.
 */
export function configurarApp(app: NestExpressApplication): void {
  app.use(helmet());
  app.disable('x-powered-by');
  app.setGlobalPrefix('api');

  app.enableCors({
    origin: obtenerFrontendUrl(app)
  });

  app.useGlobalPipes(new AppValidationPipe());
  app.useGlobalFilters(new AppExceptionFilter());
}

function obtenerFrontendUrl(app: INestApplication): string {
  const config = app.get(ConfigService, { strict: false });
  return config.get<string>('FRONTEND_URL', 'http://localhost:5173');
}
