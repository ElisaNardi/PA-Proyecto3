/** Crea los índices de indices.sql en la base. No toca datos y se puede repetir. */
import { readFile } from 'node:fs/promises';
import { conectar } from './comun.mjs';

const sql = await readFile(new URL('./indices.sql', import.meta.url), 'utf8');
const db = await conectar();
try {
  // De a una: CREATE INDEX CONCURRENTLY no puede ir dentro de una transacción.
  for (const sentencia of sql.replace(/^--.*$/gm, '').split(';').map((s) => s.trim()).filter(Boolean)) await db.query(sentencia);
  const { rows } = await db.query(`SELECT c.relname AS indice, i.indisvalid AS valido
    FROM pg_index i JOIN pg_class c ON c.oid = i.indexrelid WHERE c.relname LIKE 'idx\\_%' ORDER BY 1`);
  console.table(rows);
} finally {
  await db.end();
}
