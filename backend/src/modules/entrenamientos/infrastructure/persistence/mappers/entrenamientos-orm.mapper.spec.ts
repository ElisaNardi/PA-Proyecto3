import { TipoEntrenamiento } from '../../../domain/enums';
import { EntrenamientoOrmEntity, EjercicioOrmEntity } from '../entities';

import { EntrenamientosOrmMapper } from './entrenamientos-orm.mapper';

describe('EntrenamientosOrmMapper (reconstitución)', () => {
    it('reconstruye un entrenamiento con fechas inválidas sin lanzar', () => {
        const orm = Object.assign(new EntrenamientoOrmEntity(), {
            id: 1, boxeadorId: 7, tipo: TipoEntrenamiento.PRE_PELEA,
            fechaInicio: new Date('9999-12-31'), fechaFin: new Date('2000-01-01'), fechaPelea: null, entrenadorId: 3,
        });

        const e = EntrenamientosOrmMapper.toDomain(orm, []);

        expect(e.getFechaInicio()).toEqual(new Date('9999-12-31'));
        expect(e.getFechaFin()).toEqual(new Date('2000-01-01'));
    });

    it('reconstruye un ejercicio con pesos en 0 sin lanzar', () => {
        const orm = Object.assign(new EjercicioOrmEntity(), {
            id: 5, nombre: 'Saco', descripcion: 'x', repeticiones: 10, duracionSegundos: null, series: 3,
            peso: 0, completado: true, pesoRealizado: 0, repeticionesRealizadas: 10, segundosRealizados: null,
        });

        const e = EntrenamientosOrmMapper.ejercicioToDomain(orm);

        expect(e.getPeso()).toBe(0);
        expect(e.getPesoRealizado()).toBe(0);
    });
});
