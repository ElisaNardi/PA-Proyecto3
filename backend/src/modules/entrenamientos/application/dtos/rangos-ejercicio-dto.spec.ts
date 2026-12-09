import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';

import { AjustarRutinaDto } from './ajustar-rutina.dto';
import { AsignarEntrenamientoDto, CrearEjercicioDto } from './asignar-entrenamiento.dto';
import { CrearObjetivoDto } from './crear-objetivo.dto';
import { ModificarObjetivoDto } from './modificar-objetivo.dto';
import { RegistrarCumplimientoDto } from './registrar-cumplimiento.dto';

const INT_MAX = 2147483647;

const base = { nombre: 'Saco', descripcion: 'Golpes', series: 3, repeticiones: 10 };

const errores = async (clase: new () => object, plano: object): Promise<string[]> => {
    const lista = await validate(plainToInstance(clase, plano));
    return lista.flatMap((e) => Object.values(e.constraints ?? {}));
};

// [campo, armar payload, mín, máx, entero]
type Caso = [string, (v: number) => object, number, number, boolean];
const planificacion: Caso[] = [
    ['series', (v) => ({ ...base, series: v }), 1, 100, true],
    ['repeticiones', (v) => ({ ...base, repeticiones: v }), 1, 1000, true],
    ['duracionSegundos', (v) => ({ ...base, repeticiones: null, duracionSegundos: v }), 1, 86400, true],
    ['peso', (v) => ({ ...base, peso: v }), 0.01, 500, false],
];
const cumplimiento: Caso[] = [
    ['pesoRealizado', (v) => ({ completado: true, pesoRealizado: v }), 0, 500, false],
    ['repeticionesRealizadas', (v) => ({ completado: true, repeticionesRealizadas: v }), 0, 1000, true],
    ['segundosRealizados', (v) => ({ completado: true, segundosRealizados: v }), 0, 86400, true],
];

describe.each([
    ['CrearEjercicioDto', CrearEjercicioDto, planificacion],
    ['RegistrarCumplimientoDto', RegistrarCumplimientoDto, cumplimiento],
] as const)('%s: rangos numéricos', (_n, clase, casos) => {
    it.each(casos)('%s: límite exacto aceptado, límite + 1 rechazado', async (_campo, armar, min, max, entero) => {
        await expect(errores(clase, armar(min))).resolves.toEqual([]);
        await expect(errores(clase, armar(max))).resolves.toEqual([]);
        expect(await errores(clase, armar(entero ? max + 1 : +(max + 0.01).toFixed(2)))).toHaveLength(1);
        if (min > 0) {
            expect(await errores(clase, armar(entero ? min - 1 : +(min - 0.01).toFixed(2)))).toHaveLength(1);
        } else {
            expect(await errores(clase, armar(-1))).toHaveLength(1);
        }
    });

    it.each(casos)('%s: INT_MAX + 1 y 1e15 se rechazan (no llegan a la base)', async (_campo, armar) => {
        expect(await errores(clase, armar(INT_MAX + 1))).toHaveLength(1);
        expect(await errores(clase, armar(1e15))).toHaveLength(1);
    });

    it.each(casos.filter((c) => c[4]))('%s: rechaza decimales en campos enteros', async (_campo, armar, min) => {
        expect(await errores(clase, armar(min + 0.5))).toEqual([expect.stringContaining('número entero')]);
    });
});

describe('Rangos: decimales y mensajes', () => {
    it('el peso admite 2 decimales y rechaza 3', async () => {
        await expect(errores(CrearEjercicioDto, { ...base, peso: 20.55 })).resolves.toEqual([]);
        expect(await errores(CrearEjercicioDto, { ...base, peso: 20.555 })).toEqual(['El peso debe ser un número con hasta 2 decimales']);
    });

    it('los mensajes están en español', async () => {
        expect(await errores(CrearEjercicioDto, { ...base, series: 101 })).toEqual(['La cantidad de series debe ser como máximo 100']);
        expect(await errores(CrearEjercicioDto, { ...base, repeticiones: 1001 })).toEqual(['La cantidad de repeticiones debe ser como máximo 1000']);
        expect(await errores(RegistrarCumplimientoDto, { completado: true, segundosRealizados: 86401 }))
            .toEqual(['La cantidad de segundos realizados debe ser como máximo 86400 segundos']);
    });
});

describe('AjustarRutinaDto: mismos rangos al editar y ids acotados', () => {
    const ajuste = (ejercicio: object) => ({ ejerciciosAEditar: [{ idEjercicio: 1, ...base, ...ejercicio }] });

    it('rechaza series fuera de rango al editar', async () => {
        const lista = await validate(plainToInstance(AjustarRutinaDto, ajuste({ series: 101 })));
        expect(lista).toHaveLength(1);
    });

    it('rechaza idEjercicio y ids a eliminar por encima de INT_MAX', async () => {
        expect(await validate(plainToInstance(AjustarRutinaDto, ajuste({ })))).toHaveLength(0);
        expect(await validate(plainToInstance(AjustarRutinaDto, ajuste({ idEjercicio: INT_MAX + 1 })))).toHaveLength(1);
        expect(await validate(plainToInstance(AjustarRutinaDto, { ejerciciosAEliminar: [INT_MAX] }))).toHaveLength(0);
        expect(await validate(plainToInstance(AjustarRutinaDto, { ejerciciosAEliminar: [INT_MAX + 1] }))).toHaveLength(1);
    });
});

describe('pesoObjetivo: mismo rango que el peso corporal (30 a 250)', () => {
    it.each([
        ['CrearObjetivoDto', CrearObjetivoDto],
        ['ModificarObjetivoDto', ModificarObjetivoDto],
    ])('%s', async (_n, clase) => {
        const e = (peso: number | null) => errores(clase, { descripcion: 'Bajar', pesoObjetivo: peso });

        await expect(e(30)).resolves.toEqual([]);
        await expect(e(250)).resolves.toEqual([]);
        await expect(e(72.55)).resolves.toEqual([]);
        await expect(e(null)).resolves.toEqual([]);
        expect(await e(29.99)).toEqual(['El peso objetivo debe ser como mínimo 30 kg']);
        expect(await e(250.01)).toEqual(['El peso objetivo debe ser como máximo 250 kg']);
        expect(await e(70.123)).toEqual(['El peso objetivo debe ser un número con hasta 2 decimales']);
        expect(await e(0)).toHaveLength(1);
        expect(await e(1e15)).toHaveLength(1);
    });
});

describe('Topes de tamaño de arreglos', () => {
    const ejercicio = { nombre: 'Saco', descripcion: 'x', series: 3, repeticiones: 10 };
    const rutina = { ejercicios: [ejercicio] };
    const mensajes = async (clase: new () => object, plano: object) =>
        (await validate(plainToInstance(clase, plano))).flatMap((e) => Object.values(e.constraints ?? {}));
    const asignacion = (cambios: object) => ({
        boxeadorId: 7, tipoEntrenamiento: 'RUTINARIO', fechaInicio: '2026-11-01', rutinas: [rutina], ...cambios,
    });
    const veces = <T>(n: number, valor: T) => Array.from({ length: n }, () => valor);

    it('rutinas: 20 sí, 21 no', async () => {
        await expect(mensajes(AsignarEntrenamientoDto, asignacion({ rutinas: veces(20, rutina) }))).resolves.toEqual([]);
        expect(await mensajes(AsignarEntrenamientoDto, asignacion({ rutinas: veces(21, rutina) })))
            .toEqual(['Un entrenamiento no puede tener más de 20 rutinas']);
    });

    it('objetivos: 20 sí, 21 no', async () => {
        const objetivo = { descripcion: 'Bajar' };
        await expect(mensajes(AsignarEntrenamientoDto, asignacion({ objetivos: veces(20, objetivo) }))).resolves.toEqual([]);
        expect(await mensajes(AsignarEntrenamientoDto, asignacion({ objetivos: veces(21, objetivo) })))
            .toEqual(['Un entrenamiento no puede tener más de 20 objetivos']);
    });

    it('ejercicios por rutina: 50 sí, 51 no', async () => {
        const validas = (n: number) => validate(plainToInstance(AsignarEntrenamientoDto, asignacion({ rutinas: [{ ejercicios: veces(n, ejercicio) }] })));
        expect(await validas(50)).toHaveLength(0);
        const errores51 = await validas(51);
        const hijo = errores51[0]?.children?.[0]?.children?.[0];
        expect(Object.values(hijo?.constraints ?? {})).toEqual(['Una rutina no puede tener más de 50 ejercicios']);
    });

    it('ajustar rutina: nuevos, a editar y a eliminar (50 sí, 51 no)', async () => {
        const editar = { idEjercicio: 1, ...ejercicio };
        await expect(mensajes(AjustarRutinaDto, { ejerciciosNuevos: veces(50, ejercicio) })).resolves.toEqual([]);
        expect(await mensajes(AjustarRutinaDto, { ejerciciosNuevos: veces(51, ejercicio) }))
            .toEqual(['No se pueden enviar más de 50 ejercicios nuevos por vez']);
        expect(await mensajes(AjustarRutinaDto, { ejerciciosAEditar: veces(51, editar) }))
            .toEqual(['No se pueden enviar más de 50 ejercicios a editar por vez']);

        const ids = (n: number) => Array.from({ length: n }, (_, i) => i + 1);
        await expect(mensajes(AjustarRutinaDto, { ejerciciosAEliminar: ids(50) })).resolves.toEqual([]);
        expect(await mensajes(AjustarRutinaDto, { ejerciciosAEliminar: ids(51) }))
            .toEqual(['No se pueden eliminar más de 50 ejercicios por vez']);
    });
});
