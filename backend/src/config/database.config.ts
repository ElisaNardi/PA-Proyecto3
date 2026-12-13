import { registerAs } from '@nestjs/config';

export default registerAs('database', () => ({

  // Dirección del servidor de PostgreSQL.
  host: process.env.DB_HOST ?? 'localhost',

  // Puerto utilizado para establecer la conexión.
  port: Number(process.env.DB_PORT ?? 5434),

  // Credenciales obligatorias, validadas por validateEnv.
  username: process.env.DB_USERNAME as string,
  password: process.env.DB_PASSWORD as string,

  // Nombre de la base de datos.
  name: process.env.DB_NAME ?? 'EVOBOX',

  // Determina si la conexión requiere SSL.
  // En desarrollo local será false y en Aiven será true.
  ssl: process.env.DB_SSL === 'true',

  // Certificado utilizado para verificar la identidad
  // del servidor PostgreSQL.
  sslCa: process.env.DB_SSL_CA?.replace(/\\n/g, '\n'),

}));