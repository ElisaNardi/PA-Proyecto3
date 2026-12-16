import { Injectable } from '@nestjs/common';
import { Rol } from '../../../../shared/domain/enums';

// Casos de uso.
import { AsignarEntrenamientoUseCase } from '../use-cases/asignar-entrenamiento.use-case';
import { DefinirObjetivoUseCase } from'../use-cases/definir-objetivo.use-case';
import { ModificarObjetivoUseCase } from'../use-cases/modificar-objetivo.use-case';
import { ConsultarObjetivosUseCase } from'../use-cases/consultar-objetivos.use-case';

// DTOs.
import { AsignarEntrenamientoDto } from'../dtos/asignar-entrenamiento.dto';
import { CrearObjetivoDto } from '../dtos/crear-objetivo.dto';
import { ModificarObjetivoDto } from '../dtos/modificar-objetivo.dto';

// Responses.
import { AsignarEntrenamientoResponse } from'../responses/asignar-entrenamiento.response';
import { ObjetivoResponse } from '../responses/objetivo.response';

// HU-03.
import { ObtenerEntrenamientoUseCase } from '../use-cases/obtener-entrenamiento.use-case';
import { ConsultarEntrenamientosUseCase } from'../use-cases/consultar-entrenamientos.use-case';

// HU-04.
import { RegistrarCumplimientoUseCase } from'../use-cases/registrar-cumplimiento.use-case';
import { CompletarRutinaUseCase } from'../use-cases/completar-rutina.use-case';

// HU-05.
import { AjustarEntrenamientoUseCase } from'../use-cases/ajustar-entrenamiento.use-case';
import { AgregarRutinaUseCase } from '../use-cases/agregar-rutina.use-case';
import { AjustarRutinaUseCase } from '../use-cases/ajustar-rutina.use-case';
import { EliminarRutinaUseCase } from'../use-cases/eliminar-rutina.use-case';
import { ConsultarAdvertenciasUseCase } from'../use-cases/consultar-advertencias.use-case';

// HU-06 y HU-07: sugerencias.
import { EnviarSugerenciaUseCase } from '../use-cases/enviar-sugerencia.use-case';
import { ConsultarSugerenciasEnviadasUseCase } from '../use-cases/consultar-sugerencias-enviadas.use-case';
import { ConsultarSugerenciasRecibidasUseCase } from '../use-cases/consultar-sugerencias-recibidas.use-case';
import { ResolverSugerenciaUseCase } from '../use-cases/resolver-sugerencia.use-case';

// DTOs.
import { ConsultarEntrenamientosQueryDto } from'../dtos/consultar-entrenamientos-query.dto';
import { RegistrarCumplimientoDto } from '../dtos/registrar-cumplimiento.dto';
import { AjustarEntrenamientoDto } from'../dtos/ajustar-entrenamiento.dto';
import { AjustarRutinaDto } from'../dtos/ajustar-rutina.dto';
import { CrearRutinaDto } from '../dtos/asignar-entrenamiento.dto';
import { ConsultarSugerenciasDto, EnviarSugerenciaDto, ResolverSugerenciaDto } from '../dtos/sugerencia.dto';

// Responses.
import {EntrenamientoDetalleResponse, EntrenamientoResumenResponse,CumplimientoEjercicioResponse,RutinaDetalleResponse, AjustarEntrenamientoResponse, AgregarRutinaResponse, AjustarRutinaResponse} from '../responses/entrenamiento.response';
import { AdvertenciaLesionResponse } from '../responses/asignar-entrenamiento.response';
import { SugerenciaEnviadaResponse, SugerenciaResponse, SugerenciaResueltaResponse } from '../responses/sugerencia.response';

// La Facade centraliza las operaciones que ofrece
// el módulo Entrenamientos hacia el exterior.

@Injectable()
export class EntrenamientosFacade {

    constructor(
        // HU-01.
        private readonly asignarEntrenamientoUseCase:
            AsignarEntrenamientoUseCase,

        // HU-02.
        private readonly definirObjetivoUseCase:
            DefinirObjetivoUseCase,
        private readonly modificarObjetivoUseCase:
            ModificarObjetivoUseCase,
        private readonly consultarObjetivosUseCase:
            ConsultarObjetivosUseCase,

        // HU-03.
        private readonly obtenerEntrenamientoUseCase:
            ObtenerEntrenamientoUseCase,
        private readonly consultarEntrenamientosUseCase:
            ConsultarEntrenamientosUseCase,

        // HU-04.
        private readonly registrarCumplimientoUseCase:
            RegistrarCumplimientoUseCase,
        private readonly completarRutinaUseCase:
            CompletarRutinaUseCase,

        // HU-05.
        private readonly ajustarEntrenamientoUseCase:
            AjustarEntrenamientoUseCase,
        private readonly agregarRutinaUseCase:
            AgregarRutinaUseCase,
        private readonly ajustarRutinaUseCase:
            AjustarRutinaUseCase,
        private readonly eliminarRutinaUseCase:
            EliminarRutinaUseCase,
        private readonly consultarAdvertenciasUseCase:
            ConsultarAdvertenciasUseCase,

        // HU-06 y HU-07: sugerencias.
        private readonly enviarSugerenciaUseCase:
            EnviarSugerenciaUseCase,
        private readonly consultarSugerenciasEnviadasUseCase:
            ConsultarSugerenciasEnviadasUseCase,
        private readonly consultarSugerenciasRecibidasUseCase:
            ConsultarSugerenciasRecibidasUseCase,
        private readonly resolverSugerenciaUseCase:
            ResolverSugerenciaUseCase

    ) {}

    // HU-01: Asignar entrenamiento.
    async asignarEntrenamiento(
        entrenadorId: number,
        dto: AsignarEntrenamientoDto
    ): Promise<AsignarEntrenamientoResponse> {

        return this.asignarEntrenamientoUseCase.execute(
            entrenadorId,
            dto
        );
    }

    // HU-02: Definir un objetivo.
    async definirObjetivo(
        entrenamientoId: number,
        entrenadorId: number,
        dto: CrearObjetivoDto
    ): Promise<ObjetivoResponse> {

        return this.definirObjetivoUseCase.execute(
            entrenamientoId,
            entrenadorId,
            dto
        );
    }

    // HU-02: Modificar un objetivo existente.
    async modificarObjetivo(
        entrenamientoId: number,
        objetivoId: number,
        entrenadorId: number,
        dto: ModificarObjetivoDto
    ): Promise<ObjetivoResponse> {

        return this.modificarObjetivoUseCase.execute(
            entrenamientoId,
            objetivoId,
            entrenadorId,
            dto
        );
    }

    // HU-02: Consultar los objetivos de un entrenamiento.
    async consultarObjetivos(
        entrenamientoId: number,
        usuarioId: number,
        rol: Rol
    ): Promise<ObjetivoResponse[]> {

        return this.consultarObjetivosUseCase.execute(
            entrenamientoId,
            usuarioId,
            rol
        );
    }

    // HU-03: consultar un entrenamiento específico.
    async obtenerEntrenamiento(
        entrenamientoId: number,
        usuarioId: number,
        rol: Rol
    ): Promise<EntrenamientoDetalleResponse> {
        return this.obtenerEntrenamientoUseCase.execute(
            entrenamientoId,
            usuarioId,
            rol
        );
    }

    // HU-03: listar entrenamientos.
    async consultarEntrenamientos(
        usuarioId: number,
        rol: Rol,
        query: ConsultarEntrenamientosQueryDto
    ): Promise<EntrenamientoResumenResponse[]> {
        return this.consultarEntrenamientosUseCase.execute(
            usuarioId,
            rol,
            query
        );
    }

    // HU-04: registrar el cumplimiento individual de un ejercicio.
    async registrarCumplimiento(
        rutinaId: number,
        ejercicioId: number,
        boxeadorId: number,
        dto: RegistrarCumplimientoDto
    ): Promise<CumplimientoEjercicioResponse> {
        return this.registrarCumplimientoUseCase.execute(
            rutinaId,
            ejercicioId,
            boxeadorId,
            dto
        );
    }

    // HU-04: marcar una rutina completa como realizada.
    async completarRutina(
        rutinaId: number,
        boxeadorId: number
    ): Promise<RutinaDetalleResponse> {
        return this.completarRutinaUseCase.execute(
            rutinaId,
            boxeadorId
        );
    }

    // HU-05: ajustar los datos generales del entrenamiento.
    async ajustarEntrenamiento(
        entrenamientoId: number,
        entrenadorId: number,
        dto: AjustarEntrenamientoDto
    ): Promise<AjustarEntrenamientoResponse> {
        return this.ajustarEntrenamientoUseCase.execute(
            entrenamientoId,
            entrenadorId,
            dto
        );
    }

    // HU-05: incorporar una nueva rutina.
    async agregarRutina(
        entrenamientoId: number,
        entrenadorId: number,
        dto: CrearRutinaDto
    ): Promise<AgregarRutinaResponse> {
        return this.agregarRutinaUseCase.execute(
            entrenamientoId,
            entrenadorId,
            dto
        );
    }

    // HU-05: agregar, editar o eliminar ejercicios de una rutina.
    async ajustarRutina(
        rutinaId: number,
        entrenadorId: number,
        dto: AjustarRutinaDto
    ): Promise<AjustarRutinaResponse> {
        return this.ajustarRutinaUseCase.execute(
            rutinaId,
            entrenadorId,
            dto
        );
    }

    // HU-05: eliminar una rutina.
    async eliminarRutina(
        rutinaId: number,
        entrenadorId: number
    ): Promise<void> {
        return this.eliminarRutinaUseCase.execute(
            rutinaId,
            entrenadorId
        );
    }

    // HU-05: consultar las advertencias antes de modificar.
    async consultarAdvertencias(
        entrenamientoId: number,
        entrenadorId: number
    ): Promise<AdvertenciaLesionResponse[]> {
        return this.consultarAdvertenciasUseCase.execute(
            entrenamientoId,
            entrenadorId
        );
    }

    // HU-06: enviar una sugerencia al entrenador vinculado.
    async enviarSugerencia(
        boxeadorIdRuta: number,
        boxeadorIdAutenticado: number,
        dto: EnviarSugerenciaDto
    ): Promise<SugerenciaEnviadaResponse> {

        return this.enviarSugerenciaUseCase.execute(
            boxeadorIdRuta,
            boxeadorIdAutenticado,
            dto
        );
    }

    // HU-06: consultar las sugerencias que envió el boxeador.
    async consultarSugerenciasEnviadas(
        boxeadorIdRuta: number,
        boxeadorIdAutenticado: number
    ): Promise<SugerenciaResponse[]> {

        return this.consultarSugerenciasEnviadasUseCase.execute(
            boxeadorIdRuta,
            boxeadorIdAutenticado
        );
    }

    // HU-07: consultar las sugerencias que recibió el entrenador.
    async consultarSugerenciasRecibidas(
        entrenadorIdRuta: number,
        entrenadorIdAutenticado: number,
        query: ConsultarSugerenciasDto
    ): Promise<SugerenciaResponse[]> {

        return this.consultarSugerenciasRecibidasUseCase.execute(
            entrenadorIdRuta,
            entrenadorIdAutenticado,
            query
        );
    }

    // HU-07: marcar una sugerencia como tomada o no tomada en cuenta.
    async resolverSugerencia(
        idSugerencia: number,
        entrenadorId: number,
        dto: ResolverSugerenciaDto
    ): Promise<SugerenciaResueltaResponse> {

        return this.resolverSugerenciaUseCase.execute(
            idSugerencia,
            entrenadorId,
            dto
        );
    }
}
