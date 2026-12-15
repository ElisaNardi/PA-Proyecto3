/**
 * Puebla la base con volumen para probar rendimiento. Todo en una transacción: si algo falla, no queda nada a medias.
 * Uso (desde backend/): node --env-file=.env.carga scripts/carga/poblar.mjs
 * Cuentas: entrenador1@, boxeador1@ ... @carga.evobox.test, con la contraseña CARGA_PASSWORD.
 *  - entrenador1 tiene la mitad de los boxeadores (caso extremo del entrenador).
 *  - boxeador1 tiene ENTRENAMIENTOS_EXTREMO entrenamientos (caso extremo del boxeador).
 */
import bcrypt from 'bcrypt';
import { conectar, contarReales, DOMINIO_CARGA, numero, obligatoria, verificarReales } from './comun.mjs';

const password = obligatoria('CARGA_PASSWORD');
if (password.length < 8) throw new Error('CARGA_PASSWORD debe tener al menos 8 caracteres.');
const ENTRENADORES = numero('ENTRENADORES', 20);
const BOXEADORES = numero('BOXEADORES', 1000);
const ENTRENAMIENTOS = numero('ENTRENAMIENTOS', 10);
const ENTRENAMIENTOS_EXTREMO = numero('ENTRENAMIENTOS_EXTREMO', 100);
const DIAS = 90;

// Mismos topes que shared/domain/services/categoria-peso.calculator.ts
const categoria = (peso) => `(CASE WHEN ${peso} <= 50.8 THEN 'MOSCA' WHEN ${peso} <= 53.5 THEN 'GALLO'
  WHEN ${peso} <= 57.2 THEN 'PLUMA' WHEN ${peso} <= 61.2 THEN 'LIGERO' WHEN ${peso} <= 66.7 THEN 'WELTER'
  WHEN ${peso} <= 72.6 THEN 'MEDIANO' WHEN ${peso} <= 79.4 THEN 'SEMIPESADO' WHEN ${peso} <= 90.7 THEN 'CRUCERO'
  ELSE 'PESADO' END)`;

const db = await conectar();
const correr = async (nombre, sql, params) => {
  const { rowCount } = await db.query(sql, params);
  if (nombre) console.log(`  ${nombre}: ${rowCount}`);
};

try {
  const { rows: [{ n }] } = await db.query(`SELECT count(*)::int n FROM usuarios WHERE email LIKE '%@' || $1`, [DOMINIO_CARGA]);
  if (n > 0) throw new Error(`Ya hay ${n} usuarios de carga. Corré limpiar.mjs antes de volver a poblar.`);

  const inicio = Date.now();
  const hash = await bcrypt.hash(password, 10);
  await db.query('BEGIN');
  const reales = await contarReales(db);

  const nombres = `(ARRAY['Juan','Sofía','Martín','Lucía','Diego','Camila','Nicolás','Valentina','Pablo','Julieta'])[1 + i % 10]
    || ' ' || (ARRAY['Gómez','Fernández','Rodríguez','López','Díaz','Pérez','Romero','Sosa','Torres','Acosta','Medina'])[1 + i % 11]
    || ' ' || i`;
  await correr('entrenadores', `
    WITH u AS (INSERT INTO usuarios (nombre, email, "passwordHash", rol)
      SELECT ${nombres}, 'entrenador' || i || '@' || $1, $2, 'ENTRENADOR' FROM generate_series(1, $3::int) i RETURNING id)
    INSERT INTO entrenadores (id) SELECT id FROM u`, [DOMINIO_CARGA, hash, ENTRENADORES]);
  await correr(null, `INSERT INTO usuarios (nombre, email, "passwordHash", rol)
      SELECT ${nombres}, 'boxeador' || i || '@' || $1, $2, 'BOXEADOR' FROM generate_series(1, $3::int) i`,
    [DOMINIO_CARGA, hash, BOXEADORES]);

  // Tabla auxiliar: número de boxeador, id, entrenador asignado y peso base. Se borra sola al terminar.
  await correr(null, `CREATE TEMP TABLE bx ON COMMIT DROP AS
    SELECT num, id, 52 + num % 45 AS peso, 160 + num % 35 AS altura,
      CASE WHEN num <= $2::int / 2 OR $3::int = 1 THEN 1 ELSE 2 + num % ($3::int - 1) END AS entrenador
    FROM (SELECT id, substring(email from 'boxeador([0-9]+)@')::int AS num FROM usuarios
          WHERE rol = 'BOXEADOR' AND email LIKE '%@' || $1) t`, [DOMINIO_CARGA, BOXEADORES, ENTRENADORES]);
  await correr('boxeadores', `INSERT INTO boxeadores (id, "entrenadorId", "pesoInicial", "alturaInicial", categoria, sexo)
    SELECT bx.id, e.id, bx.peso, bx.altura, ${categoria('bx.peso')}::boxeadores_categoria_enum,
      (CASE WHEN num % 2 = 0 THEN 'FEMENINO' ELSE 'MASCULINO' END)::boxeadores_sexo_enum
    FROM bx JOIN usuarios e ON e.email = 'entrenador' || bx.entrenador || '@' || $1`, [DOMINIO_CARGA]);

  // Un entrenamiento cada 7 días hacia atrás; el más nuevo (k = 0) está en curso.
  await correr('entrenamientos', `INSERT INTO entrenamientos ("boxeadorId", tipo, "fechaInicio", "fechaFin", "fechaPelea", "entrenadorId")
    SELECT bx.id, (CASE k % 3 WHEN 0 THEN 'RUTINARIO' WHEN 1 THEN 'PRE_PELEA' ELSE 'POST_PELEA' END)::entrenamientos_tipo_enum,
      CURRENT_DATE - k * 7, CURRENT_DATE - k * 7 + 6, CASE WHEN k % 3 = 1 THEN CURRENT_DATE - k * 7 + 7 END, b."entrenadorId"
    FROM bx JOIN boxeadores b ON b.id = bx.id
    CROSS JOIN LATERAL generate_series(0, CASE WHEN bx.num = 1 THEN $1::int ELSE $2::int END - 1) k`,
    [ENTRENAMIENTOS_EXTREMO, ENTRENAMIENTOS]);
  await correr('rutinas', `INSERT INTO rutinas ("entrenamientoId")
    SELECT e.id FROM entrenamientos e JOIN bx ON bx.id = e."boxeadorId" CROSS JOIN generate_series(1, 3)`);
  await correr('ejercicios', `INSERT INTO ejercicios ("rutinaId", nombre, descripcion, repeticiones, "duracionSegundos", series, peso, completado)
    SELECT r.id, (ARRAY['Salto a la soga','Sombra','Bolsa pesada','Flexiones','Sentadillas'])[j],
      'Mantener la guardia y controlar la respiración', CASE WHEN j > 3 THEN 15 END, CASE WHEN j <= 3 THEN 180 END,
      3, CASE WHEN j = 5 THEN 20 END, e."fechaFin" < CURRENT_DATE AND e.id % 5 <> 0
    FROM rutinas r JOIN entrenamientos e ON e.id = r."entrenamientoId" JOIN bx ON bx.id = e."boxeadorId"
    CROSS JOIN generate_series(1, 5) j`);
  await correr('objetivos', `INSERT INTO objetivos ("entrenamientoId", descripcion, "pesoObjetivo")
    SELECT e.id, 'Llegar en peso y mejorar la resistencia', bx.peso - 2 FROM entrenamientos e JOIN bx ON bx.id = e."boxeadorId"`);
  await correr('referencias nutricionales', `INSERT INTO referencias_nutricionales
      ("objetivoId", "caloriasDiarias", proteinas, carbohidratos, grasas, "fechaInicio", "fechaFin", "fechaPesaje", aprobada)
    SELECT o.id, 2400, 150, 280, 75, e."fechaInicio", NULL, CURRENT_DATE + 7, true
    FROM objetivos o JOIN entrenamientos e ON e.id = o."entrenamientoId" JOIN bx ON bx.id = e."boxeadorId"
    WHERE e."fechaInicio" = CURRENT_DATE`);
  await correr('mediciones físicas', `INSERT INTO mediciones_fisicas ("boxeadorId", fecha, peso, altura, "porcentajeGrasa", "categoriaPeso")
    SELECT id, f, p, altura, 15, ${categoria('p')}::"mediciones_fisicas_categoriapeso_enum"
    FROM (SELECT id, altura, (CURRENT_DATE - (29 - m) * 3)::timestamp f, (peso - m * 0.05)::numeric(5,2) p
          FROM bx CROSS JOIN generate_series(0, 29) m) t`);
  await correr('registros de consumo', `INSERT INTO registros_consumo
      ("boxeadorId", fecha, "caloriasConsumidas", "proteinasConsumidas", "carbohidratosConsumidos", "grasasConsumidas")
    SELECT id, CURRENT_DATE - d, 2000 + (id + d) % 700, 120 + d % 40, 250 + d % 60, 60 + d % 25
    FROM bx CROSS JOIN generate_series(0, $1::int - 1) d`, [DIAS]);
  await correr('lesiones', `INSERT INTO lesiones ("boxeadorId", descripcion, zona, gravedad, fecha)
    SELECT id, 'Molestia durante el entrenamiento', (ARRAY['Mano','Hombro','Rodilla'])[l],
      (ARRAY['LEVE','MODERADA','GRAVE'])[l]::lesiones_gravedad_enum, CURRENT_DATE - l * 20
    FROM bx CROSS JOIN generate_series(1, 3) l`);
  await correr(null, `INSERT INTO cambios_estado_lesion ("lesionId", "estadoAnterior", "estadoActual", fecha)
    SELECT l.id, NULL, 'ACTIVA', l.fecha FROM lesiones l JOIN bx ON bx.id = l."boxeadorId"`);
  await correr(null, `INSERT INTO cambios_estado_lesion ("lesionId", "estadoAnterior", "estadoActual", fecha)
    SELECT l.id, 'ACTIVA', 'RECUPERADA', l.fecha + interval '10 days' FROM lesiones l JOIN bx ON bx.id = l."boxeadorId" WHERE l.zona <> 'Mano'`);
  await correr('sugerencias', `INSERT INTO sugerencias ("entrenadorId", "boxeadorId", texto, estado, "fechaEnvio", "fechaResolucion")
    SELECT b."entrenadorId", b.id, 'Me gustaría sumar más trabajo de velocidad',
      (CASE WHEN s = 1 THEN 'PENDIENTE' ELSE 'TOMADA_EN_CUENTA' END)::sugerencias_estado_enum,
      now() - s * interval '5 days', CASE WHEN s > 1 THEN now() - s * interval '4 days' END
    FROM boxeadores b JOIN bx ON bx.id = b.id CROSS JOIN generate_series(1, 3) s`);
  await verificarReales(db, reales);
  await db.query('COMMIT');
  await db.query('ANALYZE');

  const { rows: [t] } = await db.query('SELECT pg_size_pretty(pg_database_size(current_database())) tam');
  console.log(`Listo en ${((Date.now() - inicio) / 1000).toFixed(1)} s. La base ocupa ${t.tam}.`);
} catch (error) {
  await db.query('ROLLBACK').catch(() => {});
  console.error('No se cargó nada:', error.message);
  process.exitCode = 1;
} finally {
  await db.end();
}
