import { Client } from 'pg';

/** Todos los usuarios de carga terminan en este dominio: así se distinguen (y se borran) sin tocar datos reales. */
export const DOMINIO_CARGA = 'carga.evobox.test';

export function obligatoria(nombre) {
  const valor = process.env[nombre]?.trim();
  if (!valor) throw new Error(`Falta la variable ${nombre}. Pasá el archivo con: node --env-file=.env.carga ...`);
  return valor;
}

export function numero(nombre, porDefecto) {
  const valor = Number(process.env[nombre] || porDefecto);
  if (!Number.isInteger(valor) || valor < 1) throw new Error(`${nombre} debe ser un entero mayor o igual a 1.`);
  return valor;
}

export async function conectar() {
  const ssl = process.env.DB_SSL === 'true'
    ? { rejectUnauthorized: true, ca: obligatoria('DB_SSL_CA').replace(/\\n/g, '\n') }
    : false;
  const cliente = new Client({
    host: obligatoria('DB_HOST'), port: numero('DB_PORT', 5434), user: obligatoria('DB_USERNAME'),
    password: obligatoria('DB_PASSWORD'), database: obligatoria('DB_NAME'), ssl,
  });
  await cliente.connect();
  // "Hoy" es el día de Argentina, no el de UTC (que después de las 21 h ya es mañana).
  await cliente.query(`SET TIME ZONE 'America/Argentina/Buenos_Aires'`);
  console.log(`Base: ${process.env.DB_NAME} en ${process.env.DB_HOST}`);
  return cliente;
}

/** Cuenta las filas de los usuarios que NO son de carga, para comprobar que nadie los tocó. */
export async function contarReales(db) {
  const reales = `(SELECT id FROM usuarios WHERE email NOT LIKE '%@${DOMINIO_CARGA}')`;
  const partes = [`(SELECT count(*) FROM usuarios WHERE id IN ${reales}) AS usuarios`];
  for (const tabla of ['entrenamientos', 'lesiones', 'mediciones_fisicas', 'registros_consumo', 'sugerencias']) {
    partes.push(`(SELECT count(*) FROM ${tabla} WHERE "boxeadorId" IN ${reales}) AS ${tabla}`);
  }
  const { rows } = await db.query(`SELECT ${partes.join(', ')}`);
  return JSON.stringify(rows[0]);
}

/** Corta la transacción si cambió algo de los usuarios reales. */
export async function verificarReales(db, antes) {
  const despues = await contarReales(db);
  if (despues !== antes) throw new Error(`Cambiaron datos de usuarios reales: ${antes} -> ${despues}`);
  console.log(`  usuarios reales, sin cambios: ${despues}`);
}
