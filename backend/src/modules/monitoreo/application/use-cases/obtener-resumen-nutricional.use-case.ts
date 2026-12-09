import { ForbiddenException, Inject, Injectable } from '@nestjs/common';

import { ZONA_HORARIA_TOKEN } from '../../../../shared/application/config';
import { hoyEnZona } from '../../../../shared/domain/services/dia-calendario';
import { Rol } from '../../../../shared/domain/enums';
import {
    BOXEADOR_ACCESS_QUERY_TOKEN,
    REFERENCIAS_NUTRICIONALES_REPOSITORY_TOKEN,
    REGISTROS_CONSUMO_REPOSITORY_TOKEN
} from '../../domain/ports';
import type {
    IBoxeadorAccessQuery,
    IReferenciasNutricionalesRepository,
    IRegistrosConsumoRepository
} from '../../domain/ports';
import { ObtenerResumenNutricionalDto } from '../dtos';
import { ResumenNutricionalResponseMapper } from '../mappers';
import { ResumenNutricionalResponse } from '../responses';

@Injectable()
export class ObtenerResumenNutricionalUseCase {
    constructor(
        @Inject(REGISTROS_CONSUMO_REPOSITORY_TOKEN)
        private readonly registrosRepository: IRegistrosConsumoRepository,
        @Inject(REFERENCIAS_NUTRICIONALES_REPOSITORY_TOKEN)
        private readonly referenciasRepository: IReferenciasNutricionalesRepository,
        @Inject(BOXEADOR_ACCESS_QUERY_TOKEN)
        private readonly accesoBoxeador: IBoxeadorAccessQuery,
        @Inject(ZONA_HORARIA_TOKEN)
        private readonly zona: string
    ) {}

    async execute(
        idBoxeadorRuta: number,
        idBoxeadorAutenticado: number,
        rolAutenticado: Rol,
        dto: ObtenerResumenNutricionalDto
    ): Promise<ResumenNutricionalResponse> {
        await this.validarAcceso(idBoxeadorRuta, idBoxeadorAutenticado, rolAutenticado);

        const fecha = dto.fecha ?? hoyEnZona(new Date(), this.zona);
        const [registros, referenciasVigentes, referenciasPendientes] = await Promise.all([
            this.registrosRepository.findByBoxeadorIdAndFecha(idBoxeadorRuta, fecha),
            this.referenciasRepository.findVigentesByBoxeadorId(idBoxeadorRuta),
            this.referenciasRepository.findPendientesByBoxeadorId(idBoxeadorRuta)
        ]);
        const referencia = referenciasVigentes
            .sort((a, b) => b.getFechaInicio().getTime() - a.getFechaInicio().getTime())[0] ?? null;

        const referenciaPendiente = referenciasPendientes
            .sort((a, b) => b.getFechaInicio().getTime() - a.getFechaInicio().getTime())[0] ?? null;

        return ResumenNutricionalResponseMapper.toResponse(fecha, registros, referencia, referenciaPendiente);
    }

    private async validarAcceso(idBoxeador: number, idUsuario: number, rol: Rol): Promise<void> {
        if (rol === Rol.BOXEADOR && idBoxeador === idUsuario) return;
        if (rol === Rol.ENTRENADOR && await this.accesoBoxeador.estaVinculadoAEntrenador(idBoxeador, idUsuario)) return;
        throw new ForbiddenException();
    }
}