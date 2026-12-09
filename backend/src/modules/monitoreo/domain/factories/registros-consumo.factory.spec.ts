import { RegistrosConsumoFactory } from './registros-consumo.factory';

describe('RegistrosConsumoFactory', () => {
    it('crea un registro permitiendo cantidades en cero', () => {
        const registro = RegistrosConsumoFactory.crear({
            boxeadorId: 7,
            fecha: new Date('2026-11-09T00:00:00.000Z'),
            caloriasConsumidas: 0,
            proteinasConsumidas: 0,
            carbohidratosConsumidos: 0,
            grasasConsumidas: 0
        });

        expect(registro.getCaloriasConsumidas()).toBe(0);
        expect(registro.getProteinasConsumidas()).toBe(0);
        expect(registro.getCarbohidratosConsumidos()).toBe(0);
        expect(registro.getGrasasConsumidas()).toBe(0);
    });
});