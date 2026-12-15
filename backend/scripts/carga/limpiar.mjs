/** Borra SOLO los usuarios @carga.evobox.test y todo lo que cuelga de ellos. */
import { conectar, contarReales, DOMINIO_CARGA, verificarReales } from './comun.mjs';

const db = await conectar();
try {
  await db.query('BEGIN');
  const reales = await contarReales(db);
  await db.query(`CREATE TEMP TABLE u ON COMMIT DROP AS SELECT id FROM usuarios WHERE email LIKE '%@' || $1`, [DOMINIO_CARGA]);
  const deBoxeador = `"boxeadorId" IN (SELECT id FROM u)`;
  const deEntrenamiento = `"entrenamientoId" IN (SELECT id FROM entrenamientos WHERE ${deBoxeador})`;
  for (const [tabla, condicion] of [
    ['referencias_nutricionales', `"objetivoId" IN (SELECT id FROM objetivos WHERE ${deEntrenamiento})`],
    ['ejercicios', `"rutinaId" IN (SELECT id FROM rutinas WHERE ${deEntrenamiento})`],
    ['objetivos', deEntrenamiento], ['rutinas', deEntrenamiento], ['entrenamientos', deBoxeador],
    ['cambios_estado_lesion', `"lesionId" IN (SELECT id FROM lesiones WHERE ${deBoxeador})`], ['lesiones', deBoxeador],
    ['sugerencias', deBoxeador], ['mediciones_fisicas', deBoxeador], ['registros_consumo', deBoxeador],
    ['boxeadores', 'id IN (SELECT id FROM u)'], ['entrenadores', 'id IN (SELECT id FROM u)'], ['usuarios', 'id IN (SELECT id FROM u)'],
  ]) {
    const { rowCount } = await db.query(`DELETE FROM ${tabla} WHERE ${condicion}`);
    console.log(`  ${tabla}: ${rowCount} borrados`);
  }
  await verificarReales(db, reales);
  await db.query('COMMIT');
} catch (error) {
  await db.query('ROLLBACK').catch(() => {});
  console.error('No se borró nada:', error.message);
  process.exitCode = 1;
} finally {
  await db.end();
}
