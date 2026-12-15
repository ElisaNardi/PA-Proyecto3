/**
 * Mide la API con muchos usuarios a la vez. Necesita la base ya poblada.
 * Uso (desde backend/): node --env-file=.env.carga scripts/carga/medir.mjs
 * API_URL termina en /api. NIVELES: usuarios simultáneos por etapa. PAUSA_MS: lo que "piensa" cada usuario entre pantallas.
 */
import { DOMINIO_CARGA, numero, obligatoria } from './comun.mjs';

const API = obligatoria('API_URL').replace(/\/$/, '');
const password = obligatoria('CARGA_PASSWORD');
const NIVELES = (process.env.NIVELES || '1,10,25,50').split(',').map(Number);
const SEGUNDOS = numero('SEGUNDOS', 20);
const PAUSA_MS = Number(process.env.PAUSA_MS ?? 1000);
const LIMITE_MS = 20_000; // el mismo timeout que usa el frontend (core/api/api.ts)
const SESIONES = numero('SESIONES', 8); // por debajo del límite de 10 logins por minuto

const dormir = (ms) => new Promise((r) => setTimeout(r, ms));
let muestras = [];

async function pedir(nombre, ruta, { token, cuerpo } = {}) {
  const inicio = performance.now();
  let estado = 0, datos = null;
  try {
    const r = await fetch(API + ruta, {
      method: cuerpo ? 'POST' : 'GET', signal: AbortSignal.timeout(LIMITE_MS),
      headers: { ...(cuerpo && { 'content-type': 'application/json' }), ...(token && { authorization: `Bearer ${token}` }) },
      body: cuerpo && JSON.stringify(cuerpo),
    });
    datos = await r.json().catch(() => null);
    estado = r.status;
  } catch { /* red caída o timeout: queda estado 0 */ }
  muestras.push({ nombre, ms: performance.now() - inicio, estado });
  return { estado, datos };
}

async function login(cuenta) {
  const { estado, datos } = await pedir('login', '/auth/login', { cuerpo: { email: `${cuenta}@${DOMINIO_CARGA}`, password } });
  if (estado !== 200) throw new Error(`Login de ${cuenta} falló (estado ${estado}). ¿Está poblada la base? ¿Límite de logins?`);
  return { token: datos.accessToken, id: datos.usuario.idUsuario };
}

// Las mismas consultas que dispara cada pantalla del frontend.
const hoy = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Argentina/Buenos_Aires' }).format(new Date());
const pantallasBoxeador = [
  (s) => pedir('boxeador: mis entrenamientos', '/entrenamientos', s),
  (s) => pedir('boxeador: mediciones', '/monitoreo/mediciones-fisicas', s),
  (s) => pedir('boxeador: lesiones', `/boxeadores/${s.id}/lesiones`, s),
  (s) => pedir('boxeador: resumen nutricional', `/boxeadores/${s.id}/nutricion`, s),
  (s) => pedir('boxeador: evolución', `/boxeadores/${s.id}/evolucion`, s),
  (s) => pedir('boxeador: registrar consumo (escritura)', `/boxeadores/${s.id}/registros-consumo`,
    { ...s, cuerpo: { fecha: hoy, caloriasConsumidas: 5, proteinasConsumidas: 1, carbohidratosConsumidos: 1, grasasConsumidas: 1 } }),
];
const pantallasEntrenador = [
  (s) => pedir('entrenador: mis boxeadores', `/entrenadores/${s.id}/boxeadores`, s),
  (s) => pedir('entrenador: sugerencias', `/entrenadores/${s.id}/sugerencias`, s),
  (s) => pedir('entrenador: últimas mediciones', `/monitoreo/mediciones-fisicas/entrenador/${s.id}/ultimas`, s),
  (s) => pedir('entrenador: entrenamientos de un boxeador', `/entrenamientos?boxeadorId=${s.boxeador}`, s),
];

const percentil = (lista, p) => lista[Math.min(lista.length - 1, Math.ceil(lista.length * p) - 1)];
function resumir(segundos) {
  const grupos = Map.groupBy(muestras, (m) => m.nombre);
  const fila = (lista) => {
    const ms = lista.map((m) => m.ms).sort((a, b) => a - b);
    return { pedidos: ms.length, 'p50 ms': Math.round(percentil(ms, 0.5)), 'p95 ms': Math.round(percentil(ms, 0.95)),
      'máx ms': Math.round(ms.at(-1)), errores: lista.filter((m) => m.estado < 200 || m.estado >= 300).length };
  };
  const tabla = Object.fromEntries([...grupos].sort().map(([n, l]) => [n, fila(l)]));
  tabla.TOTAL = fila(muestras);
  console.table(tabla);
  if (segundos) console.log(`${(muestras.length / segundos).toFixed(1)} pedidos por segundo`);
}

console.log(`API: ${API}`);
console.log('\n1) Logins y casos extremos, de a un pedido');
// El entrenador ocupa 1 de cada 5 sesiones.
const entrenadores = [await login('entrenador1')];
const boxeadores = [];
for (let i = 1; i < SESIONES; i++) boxeadores.push(await login(`boxeador${i}`));
entrenadores[0].boxeador = boxeadores[0].id;
const extremo = boxeadores[0];
for (let i = 0; i < 5; i++) {
  for (const pantalla of pantallasBoxeador) await pantalla(extremo);
  for (const pantalla of pantallasEntrenador) await pantalla(entrenadores[0]);
}
resumir();

for (const usuarios of NIVELES) {
  muestras = [];
  const inicio = Date.now();
  const fin = inicio + SEGUNDOS * 1000;
  await Promise.all(Array.from({ length: usuarios }, async (_, i) => {
    const esEntrenador = i % 5 === 4;
    const sesion = esEntrenador ? entrenadores[0] : boxeadores[i % boxeadores.length];
    const pantallas = esEntrenador ? pantallasEntrenador : pantallasBoxeador;
    await dormir(Math.random() * PAUSA_MS);
    for (let n = i; Date.now() < fin; n++) {
      await pantallas[n % pantallas.length](sesion);
      await dormir(PAUSA_MS * (0.5 + Math.random()));
    }
  }));
  console.log(`\n2) ${usuarios} usuarios a la vez durante ${SEGUNDOS} s`);
  resumir((Date.now() - inicio) / 1000);
}
