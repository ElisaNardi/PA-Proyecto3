import request from 'supertest';

import type { AppE2E } from './app';

type Servidor = AppE2E['http'];

export interface Sesion {
  idUsuario: number;
  email: string;
  token: string;
}

export const PASSWORD_TEST = 'Password-123';

let contador = 0;
const emailUnico = (prefijo: string) => `${prefijo}.${Date.now()}.${contador++}@evobox.test`;

/** Fecha de hoy (YYYY-MM-DD) en la zona horaria de la app, más un desplazamiento en días. */
export function fechaISO(desplazamientoDias = 0): string {
  const base = new Date(Date.now() + desplazamientoDias * 86_400_000);
  return base.toLocaleDateString('en-CA', { timeZone: 'America/Argentina/Buenos_Aires' });
}

export function auth(sesion: Sesion): { Authorization: string } {
  return { Authorization: `Bearer ${sesion.token}` };
}

async function registrarYLoguear(
  http: Servidor,
  datos: { nombre: string; email: string; rol: 'ENTRENADOR' | 'BOXEADOR'; sexo?: 'MASCULINO' | 'FEMENINO' },
): Promise<Sesion> {
  const registro = await request(http)
    .post('/api/auth/registro')
    .send({ ...datos, password: PASSWORD_TEST })
    .expect(201);
  const login = await request(http)
    .post('/api/auth/login')
    .send({ email: datos.email, password: PASSWORD_TEST })
    .expect(200);
  return { idUsuario: registro.body.idUsuario as number, email: datos.email, token: login.body.accessToken as string };
}

export function crearEntrenador(http: Servidor, nombre = 'Entrenador Test', email = emailUnico('entrenador')): Promise<Sesion> {
  return registrarYLoguear(http, { nombre, email, rol: 'ENTRENADOR' });
}

export function crearBoxeador(http: Servidor, nombre = 'Boxeador Test', email = emailUnico('boxeador')): Promise<Sesion> {
  return registrarYLoguear(http, { nombre, email, rol: 'BOXEADOR', sexo: 'MASCULINO' });
}

export function login(http: Servidor, email: string, password = PASSWORD_TEST) {
  return request(http).post('/api/auth/login').send({ email, password });
}

/** El entrenador vincula al boxeador por email. Devuelve la respuesta (para poder esperar 201 o 409). */
export function vincular(http: Servidor, entrenador: Sesion, emailBoxeador: string) {
  return request(http)
    .post(`/api/entrenadores/${entrenador.idUsuario}/boxeadores`)
    .set(auth(entrenador))
    .send({ email: emailBoxeador });
}

export interface PlanCreado {
  idEntrenamiento: number;
  idRutina: number;
  idEjercicio: number;
  idObjetivo: number;
}

/** Plan mínimo válido: 1 rutina con 1 ejercicio y 1 objetivo de peso. */
export async function asignarPlan(
  http: Servidor,
  entrenador: Sesion,
  boxeador: Sesion,
  extra: Record<string, unknown> = {},
): Promise<PlanCreado> {
  const respuesta = await request(http)
    .post('/api/entrenamientos')
    .set(auth(entrenador))
    .send({
      boxeadorId: boxeador.idUsuario,
      tipoEntrenamiento: 'RUTINARIO',
      fechaInicio: fechaISO(),
      rutinas: [{ ejercicios: [{ nombre: 'Sombra', descripcion: 'Boxeo de sombra', series: 3, repeticiones: 10 }] }],
      objetivos: [{ descripcion: 'Bajar de peso', pesoObjetivo: 70 }],
      ...extra,
    })
    .expect(201);
  const cuerpo = respuesta.body;
  return {
    idEntrenamiento: cuerpo.idEntrenamiento,
    idRutina: cuerpo.rutinas[0].idRutina,
    idEjercicio: cuerpo.rutinas[0].ejercicios[0].idEjercicio,
    idObjetivo: cuerpo.objetivos[0].idObjetivo,
  };
}

export function registrarMedicion(http: Servidor, boxeador: Sesion, datos: Record<string, unknown> = {}) {
  return request(http)
    .post('/api/monitoreo/mediciones-fisicas')
    .set(auth(boxeador))
    .send({ peso: 80, altura: 175, ...datos });
}

export function calcularMeta(http: Servidor, boxeador: Sesion, objetivoId: number, fechaPesaje = fechaISO(1)) {
  return request(http)
    .post(`/api/boxeadores/${boxeador.idUsuario}/referencias-nutricionales`)
    .set(auth(boxeador))
    .send({ objetivoId, fechaPesaje });
}

export function resolverMeta(http: Servidor, entrenador: Sesion, idReferencia: number, cuerpo: Record<string, unknown>) {
  return request(http)
    .patch(`/api/referencias-nutricionales/${idReferencia}`)
    .set(auth(entrenador))
    .send(cuerpo);
}

/** Entrenador y boxeador ya vinculados. */
export async function crearParVinculado(http: Servidor) {
  const entrenador = await crearEntrenador(http);
  const boxeador = await crearBoxeador(http);
  await vincular(http, entrenador, boxeador.email).expect(201);
  return { entrenador, boxeador };
}
