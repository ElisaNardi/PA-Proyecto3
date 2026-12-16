import { Injectable } from '@nestjs/common';

import { CalcularReferenciaNutricionalDto, CrearMedicionDto } from '../dtos';
import {
    CalcularReferenciaNutricionalUseCase,
    ObtenerResumenNutricionalUseCase,
    ResolverReferenciaNutricionalUseCase,
    RegistrarConsumoUseCase,
    RegistrarMedicionFisicaUseCase,
    ObtenerMedicionesUseCase,
    ListarUltimasMedicionesDeEntrenadorUseCase
} from '../use-cases';
import {
    MedicionFisicaResponse,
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
        private readonly resolverReferenciaUseCase: ResolverReferenciaNutricionalUseCase,
        private readonly registrarMedicionUseCase: RegistrarMedicionFisicaUseCase,
        private readonly obtenerMedicionesUseCase: ObtenerMedicionesUseCase,
        private readonly listarUltimasMedicionesUseCase: ListarUltimasMedicionesDeEntrenadorUseCase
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

    registrarMedicion(idBoxeadorAutenticado: number, dto: CrearMedicionDto): Promise<MedicionFisicaResponse> {
        return this.registrarMedicionUseCase.execute(idBoxeadorAutenticado, dto);
    }

    obtenerMediciones(idBoxeadorAutenticado: number): Promise<MedicionFisicaResponse[]> {
        return this.obtenerMedicionesUseCase.execute(idBoxeadorAutenticado);
    }

    listarUltimasMediciones(
        idEntrenadorRuta: number,
        idEntrenadorAutenticado: number
    ): Promise<MedicionFisicaResponse[]> {
        return this.listarUltimasMedicionesUseCase.execute(idEntrenadorRuta, idEntrenadorAutenticado);
    }
}