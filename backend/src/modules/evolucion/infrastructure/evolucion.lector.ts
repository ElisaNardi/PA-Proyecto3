import { Inject, Injectable } from '@nestjs/common';
import { GestorEntityManager } from '../../../shared/infrastructure/unit-of-work';
import { EjercicioOrmEntity, ObjetivoOrmEntity, RutinaOrmEntity } from '../../entrenamientos/infrastructure/persistence/entities';
import { MedicionFisicaOrmEntity, ReferenciaNutricionalOrmEntity, RegistroConsumoOrmEntity } from '../../monitoreo/infrastructure/persistence/entities';
import { MEDICIONES_REPOSITORY_TOKEN, type IMedicionesRepository } from '../../monitoreo/domain/ports/mediciones-repository.port';
import type { IConsumosLector, IEntrenamientosLector, IMedicionesLector } from '../domain/ports';

/** Los filtros terminan al final del día seleccionado. */
export function finDelDia(fecha: Date): Date {
    return new Date(Date.UTC(fecha.getUTCFullYear(), fecha.getUTCMonth(), fecha.getUTCDate() + 1) - 1);
}

const aFecha = (valor: Date | string | null | undefined): Date | null => (valor ? new Date(valor) : null);

@Injectable()
export class EvolucionLector implements IMedicionesLector, IConsumosLector, IEntrenamientosLector {
    constructor(
        private readonly gestor: GestorEntityManager,
        @Inject(MEDICIONES_REPOSITORY_TOKEN)
        private readonly mediciones: IMedicionesRepository,
    ) {}

    async findFechaPrimeraMedicion(boxeadorId: number) {
        const fila = await this.gestor.actual.createQueryBuilder(MedicionFisicaOrmEntity, 'm')
            .select('MIN(m.fecha)', 'fecha')
            .where('m.boxeadorId = :boxeadorId', { boxeadorId })
            .getRawOne<{ fecha: Date | string | null }>();
        return aFecha(fila?.fecha);
    }

    async findFechaPrimerConsumo(boxeadorId: number) {
        const fila = await this.gestor.actual.createQueryBuilder(RegistroConsumoOrmEntity, 'registro')
            .select('MIN(registro.fecha)', 'fecha')
            .where('registro.boxeadorId = :boxeadorId', { boxeadorId })
            .getRawOne<{ fecha: Date | string | null }>();
        return aFecha(fila?.fecha);
    }

    async findFechaPrimeraRutina(boxeadorId: number) {
        // Las rutinas se asocian al período por la fecha de inicio de su entrenamiento (igual que findRutinasEntre).
        const fila = await this.gestor.actual.createQueryBuilder(RutinaOrmEntity, 'rutina')
            .innerJoin('rutina.entrenamiento', 'entrenamiento')
            .select('MIN(entrenamiento.fechaInicio)', 'fecha')
            .where('entrenamiento.boxeadorId = :boxeadorId', { boxeadorId })
            .getRawOne<{ fecha: Date | string | null }>();
        return aFecha(fila?.fecha);
    }

    async findPesosEntre(boxeadorId: number, desde: Date | null, hasta: Date) {
        const mediciones = await this.mediciones.findByBoxeador(boxeadorId, desde ?? undefined, finDelDia(hasta));
        return mediciones.map(m => ({ fecha: m.getFecha(), peso: m.getPeso() }));
    }

    async findRutinasEntre(boxeadorId: number, desde: Date, hasta: Date) {
        // Las rutinas se incluyen por la fecha de inicio del entrenamiento que las contiene.
        return this.gestor.actual.createQueryBuilder(RutinaOrmEntity, 'rutina')
            .innerJoin('rutina.entrenamiento', 'entrenamiento')
            .leftJoin(EjercicioOrmEntity, 'ejercicio', 'ejercicio.rutinaId = rutina.id')
            .where('entrenamiento.boxeadorId = :boxeadorId', { boxeadorId })
            .andWhere('entrenamiento.fechaInicio BETWEEN :desde AND :hasta', { desde, hasta: finDelDia(hasta) })
            .select('COUNT(ejercicio.id) > 0 AND BOOL_AND(ejercicio.completado)', 'completada')
            .groupBy('rutina.id')
            .getRawMany<{ completada: boolean }>();
    }

    async findPesoObjetivoVigente(boxeadorId: number, fecha: Date) {
        const hasta = finDelDia(fecha);
        const objetivo = await this.gestor.actual.createQueryBuilder(ObjetivoOrmEntity, 'objetivo')
            .innerJoin('objetivo.entrenamiento', 'entrenamiento')
            .where('entrenamiento.boxeadorId = :boxeadorId', { boxeadorId })
            .andWhere('entrenamiento.fechaInicio <= :hasta', { hasta })
            .andWhere('(entrenamiento.fechaFin IS NULL OR entrenamiento.fechaFin >= :fecha)', { fecha })
            .andWhere('objetivo.pesoObjetivo IS NOT NULL')
            .orderBy('entrenamiento.fechaInicio', 'DESC')
            .addOrderBy('objetivo.id', 'DESC')
            .getOne();
        return objetivo?.pesoObjetivo ?? null;
    }

    async findConsumosEntre(boxeadorId: number, desde: Date, hasta: Date) {
        const registros = await this.gestor.actual.createQueryBuilder(RegistroConsumoOrmEntity, 'registro')
            .where('registro.boxeadorId = :boxeadorId', { boxeadorId })
            .andWhere('registro.fecha BETWEEN :desde AND :hasta', { desde, hasta: finDelDia(hasta) })
            .orderBy('registro.fecha', 'ASC')
            .getMany();
        // El promedio se calcula sobre totales diarios, no sobre entradas individuales.
        const diarios = new Map<string, number>();
        for (const registro of registros) {
            const dia = registro.fecha.toISOString().slice(0, 10);
            diarios.set(dia, (diarios.get(dia) ?? 0) + registro.caloriasConsumidas);
        }
        return Array.from(diarios, ([dia, calorias]) => ({ fecha: new Date(dia), calorias }));
    }

    async findMetaDiariaVigente(boxeadorId: number, fecha: Date) {
        const hasta = finDelDia(fecha);
        const referencia = await this.gestor.actual.createQueryBuilder(ReferenciaNutricionalOrmEntity, 'referencia')
            .innerJoin('referencia.objetivo', 'objetivo')
            .innerJoin('objetivo.entrenamiento', 'entrenamiento')
            .where('entrenamiento.boxeadorId = :boxeadorId', { boxeadorId })
            .andWhere('referencia.aprobada = true')
            .andWhere('referencia.fechaInicio <= :hasta', { hasta })
            .andWhere('(referencia.fechaFin IS NULL OR referencia.fechaFin > :hasta)', { hasta })
            .orderBy('referencia.fechaInicio', 'DESC')
            .addOrderBy('referencia.id', 'DESC')
            .getOne();
        const meta = referencia?.caloriasDiarias;
        return meta !== undefined && meta > 0 ? meta : null;
    }
}
