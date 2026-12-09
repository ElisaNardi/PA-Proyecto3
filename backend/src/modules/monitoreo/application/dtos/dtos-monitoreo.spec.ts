import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';

import { AccionReferenciaNutricional, CalcularReferenciaNutricionalDto, ObtenerResumenNutricionalDto, RegistrarConsumoDto, ResolverReferenciaNutricionalDto } from '.';

const mensajes = async (clase: new () => object, plano: object) =>
    (await validate(plainToInstance(clase, plano))).flatMap((e) => Object.values(e.constraints ?? {}));

describe('Fechas estrictas YYYY-MM-DD (hoy daban 500)', () => {
    const conHora = ['2026-12-09T10:00:00Z', '2026-12-09T00:00:00.000Z', '2026-12-09 10:00'];

    it.each(conHora)('RegistrarConsumoDto rechaza fecha %p con 400 (error de validación)', async (fecha) => {
        const e = await mensajes(RegistrarConsumoDto, { fecha, caloriasConsumidas: 1, proteinasConsumidas: 1, carbohidratosConsumidos: 1, grasasConsumidas: 1 });
        expect(e).toEqual(['La fecha debe tener formato YYYY-MM-DD (sin hora)']);
    });

    it.each(conHora)('CalcularReferenciaNutricionalDto rechaza fechaPesaje %p', async (fechaPesaje) => {
        expect(await mensajes(CalcularReferenciaNutricionalDto, { objetivoId: 1, fechaPesaje }))
            .toEqual(['La fecha de pesaje debe tener formato YYYY-MM-DD (sin hora)']);
    });

    it.each(conHora)('ObtenerResumenNutricionalDto (query) rechaza fecha %p', async (fecha) => {
        expect(await mensajes(ObtenerResumenNutricionalDto, { fecha })).toEqual(['La fecha debe tener formato YYYY-MM-DD (sin hora)']);
    });

    it('acepta fechas YYYY-MM-DD y la fecha opcional ausente', async () => {
        await expect(mensajes(ObtenerResumenNutricionalDto, {})).resolves.toEqual([]);
        await expect(mensajes(ObtenerResumenNutricionalDto, { fecha: '2026-12-09' })).resolves.toEqual([]);
        await expect(mensajes(CalcularReferenciaNutricionalDto, { objetivoId: 1, fechaPesaje: '2026-12-10' })).resolves.toEqual([]);
    });
});

// campo, armar payload, mín, máx
type Caso = [string, (v: number) => object, number, number];

const consumo = (cambios: object) => ({
    fecha: '2026-12-09', caloriasConsumidas: 2000, proteinasConsumidas: 100, carbohidratosConsumidos: 200, grasasConsumidas: 50, ...cambios,
});
const ajuste = (cambios: object) => ({
    accion: AccionReferenciaNutricional.AJUSTAR, caloriasDiarias: 2000, proteinas: 100, carbohidratos: 200, grasas: 50, ...cambios,
});

const casosConsumo: Caso[] = [
    ['caloriasConsumidas', (v) => consumo({ caloriasConsumidas: v }), 0, 9999.99],
    ['proteinasConsumidas', (v) => consumo({ proteinasConsumidas: v }), 0, 999.99],
    ['carbohidratosConsumidos', (v) => consumo({ carbohidratosConsumidos: v }), 0, 999.99],
    ['grasasConsumidas', (v) => consumo({ grasasConsumidas: v }), 0, 999.99],
];
const casosAjuste: Caso[] = [
    ['caloriasDiarias', (v) => ajuste({ caloriasDiarias: v }), 0, 9999.99],
    ['proteinas', (v) => ajuste({ proteinas: v }), 0, 999.99],
    ['carbohidratos', (v) => ajuste({ carbohidratos: v }), 0, 999.99],
    ['grasas', (v) => ajuste({ grasas: v }), 0, 999.99],
];

describe.each([
    ['RegistrarConsumoDto', RegistrarConsumoDto, casosConsumo],
    ['ResolverReferenciaNutricionalDto (AJUSTAR)', ResolverReferenciaNutricionalDto, casosAjuste],
] as const)('%s: rangos según la columna', (_nombre, clase, casos) => {
    it.each(casos)('%s: acepta límite exacto, rechaza máx + 0.01, negativos y 3 decimales', async (_campo, armar, min, max) => {
        await expect(mensajes(clase, armar(min))).resolves.toEqual([]);
        await expect(mensajes(clase, armar(max))).resolves.toEqual([]);
        expect(await mensajes(clase, armar(+(max + 0.01).toFixed(2)))).toHaveLength(1);
        expect(await mensajes(clase, armar(-0.01))).toHaveLength(1);
        expect(await mensajes(clase, armar(10.123))).toHaveLength(1);
        await expect(mensajes(clase, armar(10.12))).resolves.toEqual([]);
    });

    it.each(casos)('%s: rechaza 1e15 y valores no numéricos', async (_campo, armar) => {
        expect((await mensajes(clase, armar(1e15))).length).toBeGreaterThan(0);
        expect((await mensajes(clase, armar(NaN))).length).toBeGreaterThan(0);
        expect((await mensajes(clase, armar('10' as unknown as number))).length).toBeGreaterThan(0);
    });
});

describe('Mensajes y reglas de AJUSTAR', () => {
    it('mensajes en español con la unidad', async () => {
        expect(await mensajes(RegistrarConsumoDto, consumo({ caloriasConsumidas: 10000 })))
            .toEqual(['La cantidad de calorías consumidas debe ser como máximo 9999.99 kcal']);
        expect(await mensajes(RegistrarConsumoDto, consumo({ proteinasConsumidas: 1000 })))
            .toEqual(['La cantidad de proteínas consumidas debe ser como máximo 999.99 g']);
        expect(await mensajes(ResolverReferenciaNutricionalDto, ajuste({ grasas: -1 })))
            .toEqual(['La cantidad de grasas debe ser como mínimo 0 g']);
    });

    it('APROBAR no exige ni valida los valores', async () => {
        await expect(mensajes(ResolverReferenciaNutricionalDto, { accion: AccionReferenciaNutricional.APROBAR })).resolves.toEqual([]);
        await expect(mensajes(ResolverReferenciaNutricionalDto, { accion: AccionReferenciaNutricional.APROBAR, caloriasDiarias: 1e15 })).resolves.toEqual([]);
    });

    it('AJUSTAR exige los cuatro valores', async () => {
        const faltantes = await validate(plainToInstance(ResolverReferenciaNutricionalDto, { accion: AccionReferenciaNutricional.AJUSTAR }));
        expect(faltantes.map((e) => e.property).sort()).toEqual(['calorias' + 'Diarias', 'carbohidratos', 'grasas', 'proteinas']);
    });

    it('objetivoId acotado a 1..INT_MAX', async () => {
        await expect(mensajes(CalcularReferenciaNutricionalDto, { objetivoId: 2147483647, fechaPesaje: '2026-12-10' })).resolves.toEqual([]);
        expect(await mensajes(CalcularReferenciaNutricionalDto, { objetivoId: 2147483648, fechaPesaje: '2026-12-10' })).toHaveLength(1);
        expect(await mensajes(CalcularReferenciaNutricionalDto, { objetivoId: 0, fechaPesaje: '2026-12-10' })).toHaveLength(1);
    });
});
