import request from 'supertest';

import { crearAppE2E, limpiarBase, type AppE2E } from './helpers/app';
import {
  asignarPlan, auth, calcularMeta, crearParVinculado, fechaISO, PASSWORD_TEST, registrarMedicion, type PlanCreado, type Sesion,
} from './helpers/api';

const INT_MAX_MAS_1 = 2147483648;

describe('Validaciones con la app y la base reales', () => {
  let e2e: AppE2E;
  let entrenador: Sesion;
  let boxeador: Sesion;
  let plan: PlanCreado;

  beforeAll(async () => {
    e2e = await crearAppE2E();
    await limpiarBase(e2e.dataSource);
    ({ entrenador, boxeador } = await crearParVinculado(e2e.http));
    plan = await asignarPlan(e2e.http, entrenador, boxeador);
  });
  afterAll(async () => {
    await e2e.app.close();
  });

  /** Un valor fuera de rango debe dar 400 con {message, statusCode}, nunca 500. */
  const esperar400 = (respuesta: request.Response) => {
    expect(respuesta.status).toBe(400);
    expect(respuesta.body).toMatchObject({ statusCode: 400 });
  };

  describe('C-01: valor límite de una medición (249.99)', () => {
    it('se guarda y se lee igual; el perfil y la evolución siguen cargando', async () => {
      const http = e2e.http;
      const creada = await registrarMedicion(http, boxeador, { peso: 249.99, altura: 249.99 }).expect(201);
      expect(creada.body).toMatchObject({ peso: 249.99, altura: 249.99 });

      const lista = await request(http).get('/api/monitoreo/mediciones-fisicas').set(auth(boxeador)).expect(200);
      expect(lista.body[0]).toMatchObject({ peso: 249.99, altura: 249.99 });

      const filas = await e2e.dataSource.query<{ peso: string }[]>('SELECT peso FROM mediciones_fisicas');
      expect(Number(filas[0].peso)).toBe(249.99);

      await request(http).get(`/api/boxeadores/${boxeador.idUsuario}`).set(auth(boxeador)).expect(200);
      await request(http).get(`/api/boxeadores/${boxeador.idUsuario}`).set(auth(entrenador)).expect(200);
      await request(http).get(`/api/boxeadores/${boxeador.idUsuario}/evolucion`).set(auth(entrenador)).expect(200);
      await request(http).get(`/api/evolucion/boxeadores/${boxeador.idUsuario}/peso`).set(auth(boxeador)).expect(200);
    });
  });

  describe('A-05: máximo + 0.01 o INT_MAX + 1 → 400', () => {
    it.each([
      ['peso 250.01', { peso: 250.01 }],
      ['peso INT_MAX+1', { peso: INT_MAX_MAS_1 }],
      ['altura 250.01', { altura: 250.01 }],
      ['altura INT_MAX+1', { altura: INT_MAX_MAS_1 }],
      ['porcentajeGrasa 100.01', { porcentajeGrasa: 100.01 }],
      ['envergadura 250.01', { envergadura: 250.01 }],
      ['perímetro 300.01', { perimetros: { brazo: 300.01 } }],
      ['perímetro INT_MAX+1', { perimetros: { pecho: INT_MAX_MAS_1 } }],
    ])('medición: %s', async (_nombre, extra) => {
      esperar400(await registrarMedicion(e2e.http, boxeador, extra));
    });

    const consumoValido = { fecha: fechaISO(), caloriasConsumidas: 1800, proteinasConsumidas: 120, carbohidratosConsumidos: 200, grasasConsumidas: 60 };
    it.each([
      ['calorías 10000', { caloriasConsumidas: 10000 }],
      ['calorías INT_MAX+1', { caloriasConsumidas: INT_MAX_MAS_1 }],
      ['proteínas 1000', { proteinasConsumidas: 1000 }],
      ['carbohidratos 999.99+0.01', { carbohidratosConsumidos: 1000 }],
      ['grasas INT_MAX+1', { grasasConsumidas: INT_MAX_MAS_1 }],
    ])('consumo: %s', async (_nombre, extra) => {
      const respuesta = await request(e2e.http)
        .post(`/api/boxeadores/${boxeador.idUsuario}/registros-consumo`)
        .set(auth(boxeador))
        .send({ ...consumoValido, ...extra });
      esperar400(respuesta);
    });

    const ejercicio = { nombre: 'Saco', descripcion: 'Golpes al saco', series: 3, repeticiones: 10 };
    it.each([
      ['series 101', { series: 101 }],
      ['series INT_MAX+1', { series: INT_MAX_MAS_1 }],
      ['repeticiones 1001', { repeticiones: 1001 }],
      ['duración 86401', { duracionSegundos: 86401 }],
      ['peso 500.01', { peso: 500.01 }],
      ['peso INT_MAX+1', { peso: INT_MAX_MAS_1 }],
    ])('plan (ejercicio): %s', async (_nombre, extra) => {
      const respuesta = await request(e2e.http)
        .post('/api/entrenamientos')
        .set(auth(entrenador))
        .send({
          boxeadorId: boxeador.idUsuario,
          tipoEntrenamiento: 'RUTINARIO',
          fechaInicio: fechaISO(),
          rutinas: [{ ejercicios: [{ ...ejercicio, ...extra }] }],
        });
      esperar400(respuesta);
    });

    it.each([
      ['boxeadorId INT_MAX+1', { boxeadorId: INT_MAX_MAS_1 }],
      ['pesoObjetivo 250.01', { objetivos: [{ descripcion: 'Meta', pesoObjetivo: 250.01 }] }],
    ])('plan: %s', async (_nombre, extra) => {
      const respuesta = await request(e2e.http)
        .post('/api/entrenamientos')
        .set(auth(entrenador))
        .send({
          boxeadorId: boxeador.idUsuario,
          tipoEntrenamiento: 'RUTINARIO',
          fechaInicio: fechaISO(),
          rutinas: [{ ejercicios: [ejercicio] }],
          ...extra,
        });
      esperar400(respuesta);
    });

    it.each([
      ['peso realizado 500.01', { pesoRealizado: 500.01 }],
      ['peso realizado INT_MAX+1', { pesoRealizado: INT_MAX_MAS_1 }],
      ['repeticiones realizadas 1001', { repeticionesRealizadas: 1001 }],
      ['repeticiones realizadas INT_MAX+1', { repeticionesRealizadas: INT_MAX_MAS_1 }],
      ['segundos realizados 86401', { segundosRealizados: 86401 }],
    ])('cumplimiento de ejercicio: %s', async (_nombre, extra) => {
      const respuesta = await request(e2e.http)
        .patch(`/api/rutinas/${plan.idRutina}/ejercicios/${plan.idEjercicio}/cumplimiento`)
        .set(auth(boxeador))
        .send({ completado: true, ...extra });
      esperar400(respuesta);
    });

    it('cumplimiento: id de ejercicio INT_MAX+1 → 400', async () => {
      const respuesta = await request(e2e.http)
        .patch(`/api/rutinas/${plan.idRutina}/ejercicios/${INT_MAX_MAS_1}/cumplimiento`)
        .set(auth(boxeador))
        .send({ completado: true });
      esperar400(respuesta);
    });

    it('textos de largo máximo + 1 en el registro → 400', async () => {
      const base = { password: PASSWORD_TEST, rol: 'ENTRENADOR' };
      esperar400(await request(e2e.http).post('/api/auth/registro').send({ ...base, nombre: 'a'.repeat(101), email: 'largo1@evobox.test' }));
      esperar400(await request(e2e.http).post('/api/auth/registro').send({ ...base, nombre: 'Ok', email: `${'a'.repeat(90)}@evobox.test` }));
      esperar400(await request(e2e.http).post('/api/auth/registro').send({ ...base, nombre: 'Ok', email: 'largo2@evobox.test', password: 'a'.repeat(73) }));
    });

    it('textos de largo máximo + 1 en lesiones → 400', async () => {
      const lesion = { zona: 'Hombro', descripcion: 'Dolor', gravedad: 'LEVE', fecha: fechaISO() };
      const registrar = (extra: object) =>
        request(e2e.http).post(`/api/boxeadores/${boxeador.idUsuario}/lesiones`).set(auth(boxeador)).send({ ...lesion, ...extra });
      esperar400(await registrar({ zona: 'z'.repeat(101) }));
      esperar400(await registrar({ descripcion: 'd'.repeat(256) }));
    });
  });

  describe('A-06: fechas con hora en nutrición → 400', () => {
    it('consumo con fecha con hora', async () => {
      const respuesta = await request(e2e.http)
        .post(`/api/boxeadores/${boxeador.idUsuario}/registros-consumo`)
        .set(auth(boxeador))
        .send({ fecha: `${fechaISO()}T10:30:00`, caloriasConsumidas: 1800, proteinasConsumidas: 120, carbohidratosConsumidos: 200, grasasConsumidas: 60 });
      esperar400(respuesta);
    });

    it('cálculo de meta con fechaPesaje con hora', async () => {
      esperar400(await calcularMeta(e2e.http, boxeador, plan.idObjetivo, `${fechaISO(1)}T00:00:00.000Z`));
    });

    it('resumen nutricional con fecha con hora', async () => {
      const respuesta = await request(e2e.http)
        .get(`/api/boxeadores/${boxeador.idUsuario}/nutricion`)
        .query({ fecha: `${fechaISO()}T10:00:00` })
        .set(auth(boxeador));
      esperar400(respuesta);
    });
  });

  describe('IDs en la URL', () => {
    it('GET /api/boxeadores/:id con un id válido → 200', async () => {
      const respuesta = await request(e2e.http).get(`/api/boxeadores/${boxeador.idUsuario}`).set(auth(boxeador)).expect(200);
      expect(respuesta.body).toMatchObject({ idBoxeador: boxeador.idUsuario });
    });

    it('GET /api/boxeadores/:id/lesiones con un id válido → 200', async () => {
      await request(e2e.http).get(`/api/boxeadores/${boxeador.idUsuario}/lesiones`).set(auth(boxeador)).expect(200);
    });

    it.each(['abc', '0', '99999999999', '1.5', '1e3', '0x10', '-1'])('GET /api/boxeadores/%s → 400', async (id) => {
      esperar400(await request(e2e.http).get(`/api/boxeadores/${id}`).set(auth(boxeador)));
    });
  });
});
