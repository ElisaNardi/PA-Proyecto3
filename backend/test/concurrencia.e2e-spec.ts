import request from 'supertest';

import { crearAppE2E, limpiarBase, type AppE2E } from './helpers/app';
import {
  asignarPlan, auth, calcularMeta, crearBoxeador, crearEntrenador, crearParVinculado, fechaISO, PASSWORD_TEST, resolverMeta, vincular,
} from './helpers/api';

/** Cuenta cuántas respuestas tuvieron cada status. */
function contarStatus(respuestas: request.Response[]): Record<number, number> {
  const cuenta: Record<number, number> = {};
  for (const r of respuestas) cuenta[r.status] = (cuenta[r.status] ?? 0) + 1;
  return cuenta;
}

describe('Concurrencia (pedidos HTTP simultáneos reales)', () => {
  let e2e: AppE2E;

  beforeAll(async () => {
    e2e = await crearAppE2E();
  });
  beforeEach(async () => {
    await limpiarBase(e2e.dataSource);
  });
  afterAll(async () => {
    await e2e.app.close();
  });

  it('A-03: 8 registros simultáneos con el mismo email → un 201 y siete 409', async () => {
    const cuerpo = { nombre: 'Duplicado', email: 'duplicado@evobox.test', password: PASSWORD_TEST, rol: 'ENTRENADOR' };

    const respuestas = await Promise.all(
      Array.from({ length: 8 }, () => request(e2e.http).post('/api/auth/registro').send(cuerpo)),
    );

    expect(contarStatus(respuestas)).toEqual({ 201: 1, 409: 7 });
    const filas = await e2e.dataSource.query<{ n: string }[]>(`SELECT COUNT(*) AS n FROM usuarios WHERE email = $1`, [cuerpo.email]);
    expect(Number(filas[0].n)).toBe(1);
  });

  it('A-01: 2 entrenadores vinculan al mismo boxeador a la vez → un 201 y un 409; el boxeador queda con el ganador', async () => {
    const entrenadorA = await crearEntrenador(e2e.http, 'Entrenador A');
    const entrenadorB = await crearEntrenador(e2e.http, 'Entrenador B');
    const boxeador = await crearBoxeador(e2e.http);

    const [respA, respB] = await Promise.all([
      vincular(e2e.http, entrenadorA, boxeador.email),
      vincular(e2e.http, entrenadorB, boxeador.email),
    ]);

    expect([respA.status, respB.status].sort((a, b) => a - b)).toEqual([201, 409]);
    const ganador = respA.status === 201 ? entrenadorA : entrenadorB;
    const filas = await e2e.dataSource.query<{ entrenadorId: number }[]>(
      `SELECT "entrenadorId" FROM boxeadores WHERE id = $1`, [boxeador.idUsuario],
    );
    expect(filas[0].entrenadorId).toBe(ganador.idUsuario);
  });

  it('A-02: 4 PATCH simultáneos sobre la misma meta (2 APROBAR, 2 AJUSTAR) → uno exitoso, el resto 409; una sola meta vigente', async () => {
    const { entrenador, boxeador } = await crearParVinculado(e2e.http);
    const plan = await asignarPlan(e2e.http, entrenador, boxeador);
    await request(e2e.http).post('/api/monitoreo/mediciones-fisicas').set(auth(boxeador)).send({ peso: 80, altura: 175 }).expect(201);
    const meta = await calcularMeta(e2e.http, boxeador, plan.idObjetivo).expect(201);
    const id = meta.body.idReferenciaNutricional as number;

    const ajuste = { accion: 'AJUSTAR', caloriasDiarias: 2500, proteinas: 150, carbohidratos: 300, grasas: 70 };
    const respuestas = await Promise.all([
      resolverMeta(e2e.http, entrenador, id, { accion: 'APROBAR' }),
      resolverMeta(e2e.http, entrenador, id, ajuste),
      resolverMeta(e2e.http, entrenador, id, { accion: 'APROBAR' }),
      resolverMeta(e2e.http, entrenador, id, ajuste),
    ]);

    expect(contarStatus(respuestas)).toEqual({ 200: 1, 409: 3 });
    const vigentes = await e2e.dataSource.query<{ n: string }[]>(
      `SELECT COUNT(*) AS n FROM referencias_nutricionales WHERE aprobada = true AND "fechaFin" IS NULL`,
    );
    expect(Number(vigentes[0].n)).toBe(1);
    const pendientes = await e2e.dataSource.query<{ n: string }[]>(
      `SELECT COUNT(*) AS n FROM referencias_nutricionales WHERE aprobada = false AND "fechaFin" IS NULL`,
    );
    expect(Number(pendientes[0].n)).toBe(0);
  });

  it('calcular meta: 2 cálculos simultáneos del mismo boxeador → una sola meta pendiente en la base', async () => {
    const { entrenador, boxeador } = await crearParVinculado(e2e.http);
    const plan = await asignarPlan(e2e.http, entrenador, boxeador);
    await request(e2e.http).post('/api/monitoreo/mediciones-fisicas').set(auth(boxeador)).send({ peso: 80, altura: 175 }).expect(201);

    const respuestas = await Promise.all([
      calcularMeta(e2e.http, boxeador, plan.idObjetivo),
      calcularMeta(e2e.http, boxeador, plan.idObjetivo),
    ]);

    // Nunca 500: uno crea la meta (201) y el otro puede reemplazarla (201) o ser rechazado (409).
    for (const r of respuestas) expect([201, 409]).toContain(r.status);
    expect(respuestas.some((r) => r.status === 201)).toBe(true);
    const pendientes = await e2e.dataSource.query<{ n: string }[]>(
      `SELECT COUNT(*) AS n FROM referencias_nutricionales WHERE aprobada = false AND "fechaFin" IS NULL`,
    );
    expect(Number(pendientes[0].n)).toBe(1);
  });

  it('lesiones: 5 "RECUPERADA" simultáneos → un 200 y cuatro 409', async () => {
    const { boxeador } = await crearParVinculado(e2e.http);
    const lesion = await request(e2e.http)
      .post(`/api/boxeadores/${boxeador.idUsuario}/lesiones`)
      .set(auth(boxeador))
      .send({ zona: 'Hombro', descripcion: 'Dolor al golpear', gravedad: 'MODERADA', fecha: fechaISO() })
      .expect(201);
    const idLesion = lesion.body.idLesion as number;

    const respuestas = await Promise.all(
      Array.from({ length: 5 }, () =>
        request(e2e.http).patch(`/api/lesiones/${idLesion}/estado`).set(auth(boxeador)).send({ estado: 'RECUPERADA' }),
      ),
    );

    expect(contarStatus(respuestas)).toEqual({ 200: 1, 409: 4 });
    // El estado de la lesión se deriva de sus cambios: uno inicial (ACTIVA) y un único ACTIVA → RECUPERADA.
    const cambios = await e2e.dataSource.query<{ estadoAnterior: string | null; estadoActual: string }[]>(
      `SELECT "estadoAnterior", "estadoActual" FROM cambios_estado_lesion WHERE "lesionId" = $1 ORDER BY id`, [idLesion],
    );
    expect(cambios).toEqual([
      { estadoAnterior: null, estadoActual: 'ACTIVA' },
      { estadoAnterior: 'ACTIVA', estadoActual: 'RECUPERADA' },
    ]);
  });

  it('sugerencias: 5 resoluciones simultáneas → un 200 y cuatro 409', async () => {
    const { entrenador, boxeador } = await crearParVinculado(e2e.http);
    const sugerencia = await request(e2e.http)
      .post(`/api/boxeadores/${boxeador.idUsuario}/sugerencias`)
      .set(auth(boxeador))
      .send({ texto: 'Quisiera entrenar menos los lunes' })
      .expect(201);
    const idSugerencia = (sugerencia.body.idSugerencia ?? sugerencia.body.id) as number;
    expect(idSugerencia).toBeGreaterThan(0);

    const respuestas = await Promise.all(
      Array.from({ length: 5 }, () =>
        request(e2e.http).patch(`/api/sugerencias/${idSugerencia}`).set(auth(entrenador)).send({ estado: 'TOMADA_EN_CUENTA' }),
      ),
    );

    expect(contarStatus(respuestas)).toEqual({ 200: 1, 409: 4 });
    const filas = await e2e.dataSource.query<{ estado: string }[]>(`SELECT estado FROM sugerencias WHERE id = $1`, [idSugerencia]);
    expect(filas[0].estado).toBe('TOMADA_EN_CUENTA');
  });
});
