import { Injectable } from '@nestjs/common';

import { CalcularReferenciaNutricionalDto } from '../dtos';
import {
    CalcularReferenciaNutricionalUseCase,
    ObtenerResumenNutricionalUseCase,
    ResolverReferenciaNutricionalUseCase,
    RegistrarConsumoUseCase
} from '../use-cases';
import {
    ReferenciaNutricionalResponse,
    RegistroConsumoResponse,
    ResumenNutricionalResponse
} from '../responses';
import {
    ObtenerResumenNutricionalDto,
    RegistrarConsumoDto,
    ResolverReferenciaNutricionalDto
} from '../dtos';
import { Rol } from '../../../../shared/domain/enums';

@Injectable()
export class MonitoreoFacade {
    constructor(
        private readonly calcularReferenciaUseCase: CalcularReferenciaNutricionalUseCase,
        private readonly registrarConsumoUseCase: RegistrarConsumoUseCase,
        private readonly obtenerResumenNutricionalUseCase: ObtenerResumenNutricionalUseCase,
        private readonly resolverReferenciaUseCase: ResolverReferenciaNutricionalUseCase
    ) {}

    calcularReferencia(
        idBoxeadorRuta: number,
        idBoxeadorAutenticado: number,
        dto: CalcularReferenciaNutricionalDto
    ): Promise<ReferenciaNutricionalResponse> {
        return this.calcularReferenciaUseCase.execute(idBoxeadorRuta, idBoxeadorAutenticado, dto);
    }

    registrarConsumo(
        idBoxeadorRuta: number,
        idBoxeadorAutenticado: number,
        dto: RegistrarConsumoDto
    ): Promise<RegistroConsumoResponse> {
        return this.registrarConsumoUseCase.execute(idBoxeadorRuta, idBoxeadorAutenticado, dto);
    }

    obtenerResumenNutricional(
        idBoxeadorRuta: number,
        idBoxeadorAutenticado: number,
        rolAutenticado: Rol,
        dto: ObtenerResumenNutricionalDto
    ): Promise<ResumenNutricionalResponse> {
        return this.obtenerResumenNutricionalUseCase.execute(idBoxeadorRuta, idBoxeadorAutenticado, rolAutenticado, dto);
    }

    resolverReferencia(
        idReferencia: number,
        idEntrenadorAutenticado: number,
        rolAutenticado: Rol,
        dto: ResolverReferenciaNutricionalDto
    ): Promise<ReferenciaNutricionalResponse> {
        return this.resolverReferenciaUseCase.execute(
            idReferencia,
            idEntrenadorAutenticado,
            rolAutenticado,
            dto
        );
    }

}