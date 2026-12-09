import request from 'supertest';

import { crearAppE2E, limpiarBase, type AppE2E } from './helpers/app';
import {
  asignarPlan, auth, calcularMeta, crearBoxeador, crearEntrenador, fechaISO, registrarMedicion, resolverMeta, vincular,
} from './helpers/api';

describe('Flujo principal (smoke)', () => {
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

  it('registro → login → vincular (email en mayúsculas) → plan → cumplimiento → medición → consumo → meta → aprobar → evolución', async () => {
    const http = e2e.http;

    const entrenador = await crearEntrenador(http); // registro 201 + login 200
    const boxeador = await crearBoxeador(http);

    // El email se normaliza: vincular con mayúsculas igual encuentra al boxeador.
    const vinculo = await vincular(http, entrenador, boxeador.email.toUpperCase()).expect(201);
    expect(vinculo.body).toMatchObject({ idEntrenador: entrenador.idUsuario, idBoxeador: boxeador.idUsuario });

    const plan = await asignarPlan(http, entrenador, boxeador);

    await request(http)
      .patch(`/api/rutinas/${plan.idRutina}/cumplimiento`)
      .set(auth(boxeador))
      .send({ completado: true })
      .expect(200);

    const medicion = await registrarMedicion(http, boxeador, { peso: 80, altura: 175 }).expect(201);
    expect(medicion.body).toMatchObject({ peso: 80, altura: 175 });

    await request(http)
      .post(`/api/boxeadores/${boxeador.idUsuario}/registros-consumo`)
      .set(auth(boxeador))
      .send({ fecha: fechaISO(), caloriasConsumidas: 1800, proteinasConsumidas: 120, carbohidratosConsumidos: 200, grasasConsumidas: 60 })
      .expect(201);

    const meta = await calcularMeta(http, boxeador, plan.idObjetivo).expect(201);
    expect(meta.body).toMatchObject({ aprobada: false });

    await resolverMeta(http, entrenador, meta.body.idReferenciaNutricional, { accion: 'APROBAR' }).expect(200);

    const nutricion = await request(http)
      .get(`/api/boxeadores/${boxeador.idUsuario}/nutricion`)
      .set(auth(boxeador))
      .expect(200);
    expect(nutricion.body.referenciaVigente).toMatchObject({ idReferenciaNutricional: meta.body.idReferenciaNutricional });

    const evolucion = await request(http)
      .get(`/api/boxeadores/${boxeador.idUsuario}/evolucion`)
      .set(auth(entrenador))
      .expect(200);
    expect(evolucion.body.cumplimientoRutinas).toMatchObject({ asignadas: 1, completadas: 1 });
  });
});
