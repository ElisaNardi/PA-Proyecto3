import { Module } from '@nestjs/common';
import { SugerenciasController } from './infrastructure/presentation/controllers/sugerencias.controller';

// Módulos externos.
import { UsuariosModule } from '../usuarios/usuarios.module';
import { LesionesModule } from '../lesiones/lesiones.module';

// Persistencia.
import { EntrenamientosPersistenceModule } from './infrastructure/persistence/entrenamientos-persistence.module';

// Controllers.
import { EntrenamientosController } from'./infrastructure/presentation/controllers/entrenamientos.controller';
import { RutinasController } from'./infrastructure/presentation/controllers/rutinas.controller';

// Facade.
import { EntrenamientosFacade } from './application/facades/entrenamientos.facade';

// Servicios de aplicación.
import { AccesoEntrenamientoValidator } from './application/services/acceso-entrenamiento.validator';
import { EntrenamientoFinder } from './application/services/entrenamiento.finder';
import { AdvertenciasLesionesService } from './application/services/advertencias-lesiones.service';

// HU-01.
import { AsignarEntrenamientoUseCase } from'./application/use-cases/asignar-entrenamiento.use-case';

// HU-02.
import { DefinirObjetivoUseCase } from'./application/use-cases/definir-objetivo.use-case';
import { ModificarObjetivoUseCase } from'./application/use-cases/modificar-objetivo.use-case';
import { ConsultarObjetivosUseCase } from'./application/use-cases/consultar-objetivos.use-case';

// HU-03.
import { ObtenerEntrenamientoUseCase } from'./application/use-cases/obtener-entrenamiento.use-case';
import { ConsultarEntrenamientosUseCase } from'./application/use-cases/consultar-entrenamientos.use-case';

// HU-04.
import { RegistrarCumplimientoUseCase } from'./application/use-cases/registrar-cumplimiento.use-case';
import { CompletarRutinaUseCase } from'./application/use-cases/completar-rutina.use-case';

// HU-05.
import { AjustarEntrenamientoUseCase } from'./application/use-cases/ajustar-entrenamiento.use-case';
import { AgregarRutinaUseCase } from './application/use-cases/agregar-rutina.use-case';
import { AjustarRutinaUseCase } from  './application/use-cases/ajustar-rutina.use-case';
import { EliminarRutinaUseCase } from'./application/use-cases/eliminar-rutina.use-case';
import { ConsultarAdvertenciasUseCase } from'./application/use-cases/consultar-advertencias.use-case';

// HU-06 y HU-07: sugerencias.
import { EnviarSugerenciaUseCase } from './application/use-cases/enviar-sugerencia.use-case';
import { ConsultarSugerenciasEnviadasUseCase } from './application/use-cases/consultar-sugerencias-enviadas.use-case';
import { ConsultarSugerenciasRecibidasUseCase } from './application/use-cases/consultar-sugerencias-recibidas.use-case';
import { ResolverSugerenciaUseCase } from './application/use-cases/resolver-sugerencia.use-case';

@Module({

    // Importar las dependencias proporcionadas por otros módulos.
    imports: [
        UsuariosModule,
        LesionesModule,
        EntrenamientosPersistenceModule
    ],

    // Registrar todos los endpoints del módulo.
    controllers: [
        EntrenamientosController,
        RutinasController,
        SugerenciasController
    ],

    // Registrar los componentes que NestJS debe instanciar.
    providers: [
        // HU-01.
        AsignarEntrenamientoUseCase,

        // HU-02.
        DefinirObjetivoUseCase,
        ModificarObjetivoUseCase,
        ConsultarObjetivosUseCase,

        // HU-03.
        ObtenerEntrenamientoUseCase,
        ConsultarEntrenamientosUseCase,

        // HU-04.
        RegistrarCumplimientoUseCase,
        CompletarRutinaUseCase,

        // HU-05.
        AjustarEntrenamientoUseCase,
        AgregarRutinaUseCase,
        AjustarRutinaUseCase,
        EliminarRutinaUseCase,
        ConsultarAdvertenciasUseCase,

        // HU-06 y HU-07: sugerencias.
        EnviarSugerenciaUseCase,
        ConsultarSugerenciasEnviadasUseCase,
        ConsultarSugerenciasRecibidasUseCase,
        ResolverSugerenciaUseCase,

        // Componentes compartidos.
        AccesoEntrenamientoValidator,
        EntrenamientoFinder,
        AdvertenciasLesionesService,
        EntrenamientosFacade
    ],

    // Permitir que otros módulos utilicen nuestras operaciones
    // cuando necesitemos integrar Monitoreo y Evolución.
    exports: [
        EntrenamientosFacade
    ]
})
export class EntrenamientosModule {}
