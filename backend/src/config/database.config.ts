import { registerAs } from '@nestjs/config';

// DB_USERNAME y DB_PASSWORD son obligatorias (las valida validateEnv al arrancar): no hay credenciales por defecto.
export default registerAs('database', () => ({
  host: process.env.DB_HOST ?? 'localhost',
  port: Number(process.env.DB_PORT ?? 5434),
  username: process.env.DB_USERNAME as string,
  password: process.env.DB_PASSWORD as string,
  name: process.env.DB_NAME ?? 'EVOBOX',
}));
