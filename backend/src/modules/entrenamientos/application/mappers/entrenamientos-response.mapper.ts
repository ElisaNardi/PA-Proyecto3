//construir la respuesta de la API
import { Entrenamiento } from '../../domain/entities';
import {  AsignarEntrenamientoResponse, AdvertenciaLesionResponse} from '../responses/asignar-entrenamiento.response';
import { Objetivo } from '../../domain/entities';
import { ObjetivoResponse } from '../responses/objetivo.response';
import { Ejercicio, Rutina } from '../../domain/entities';
import { CumplimientoEjercicioResponse,  EjercicioDetalleResponse,  RutinaDetalleResponse, EntrenamientoResumenResponse, EntrenamientoDetalleResponse,  AjustarEntrenamientoResponse,  AgregarRutinaResponse,  AjustarRutinaResponse} from '../responses/entrenamiento.response';

export class EntrenamientosResponseMapper {
    static toResponse(
        entrenamiento: Entrenamiento,
        advertencias: AdvertenciaLesionResponse[]
    ): AsignarEntrenamientoResponse {

        return {
            idEntrenamiento: entrenamiento.getId()!,
            tipoEntrenamiento: entrenamiento.getTipo(),
            fechaInicio:
                entrenamiento.getFechaInicio()
                    .toISOString() //transforma en un texto, ej.:2026-11-01T00:00:00.000Z
                    .slice(0, 10), //Obtiene los primeros diez caracteres, queda algo: 2026-11-01
            fechaFin:
                entrenamiento.getFechaFin()
                    ?.toISOString()
                    .slice(0, 10) ?? null,
            fechaPelea:
                entrenamiento.getFechaPelea()
                    ?.toISOString()
                    .slice(0, 10) ?? null,

            rutinas: entrenamiento.getRutinas().map(rutina => ({
                idRutina: rutina.getId()!,
                ejercicios: rutina.getEjercicios().map(ejercicio => ({
                    idEjercicio: ejercicio.getId()!,
                    nombre: ejercicio.getNombre(),
                    completado: ejercicio.fueCompletado()
                }))
            })),

            objetivos: entrenamiento.getObjetivos().map(objetivo => this.toObjetivoResponse(objetivo)),
            advertencias
        };
    }
    // Transforma un objetivo del dominio en la respuesta
    // que espera recibir el frontend.
    static toObjetivoResponse(
        objetivo: Objetivo
    ): ObjetivoResponse {
        const id = objetivo.getId();
        // El Response Mapper se utiliza después de persistir o recuperar
        // el objetivo. Por lo tanto, debe tener un identificador.
        if (id === null) {
            throw new Error('El objetivo todavía no fue persistido');
        }
        return {
            idObjetivo: id,
            descripcion: objetivo.getDescripcion(),
            pesoObjetivo: objetivo.getPesoObjetivo()
        };
    }
    // Obtener un ID persistido.
    // Evitamos devolver identificadores null por error.
    private static idPersistido(id: number | null): number {
        if (id === null) {
            throw new Error('El objeto todavía no fue persistido');
        }
        return id;
    }

    // HU-04: transformar los datos reales de un ejercicio.
    static toCumplimientoResponse(
        ejercicio: Ejercicio
    ): CumplimientoEjercicioResponse {
        return {
            idEjercicio: this.idPersistido(ejercicio.getId()),
            completado: ejercicio.fueCompletado(),
            pesoRealizado: ejercicio.getPesoRealizado(),
            repeticionesRealizadas:
                ejercicio.getRepeticionesRealizadas(),
            segundosRealizados:
                ejercicio.getSegundosRealizados()
        };
    }

    // HU-03: mostrar la planificación y el cumplimiento del ejercicio.
    static toEjercicioDetalle(
        ejercicio: Ejercicio
    ): EjercicioDetalleResponse {
        return {
            // Reutilizar los atributos del cumplimiento.
            ...this.toCumplimientoResponse(ejercicio),
            // Incorporar los parámetros planificados.
            nombre: ejercicio.getNombre(),
            descripcion: ejercicio.getDescripcion(),
            series: ejercicio.getSeries(),
            repeticiones: ejercicio.getRepeticiones(),
            duracionSegundos: ejercicio.getDuracionSegundos(),
            peso: ejercicio.getPeso()
        };
    }

    // Transformar una rutina con todos sus ejercicios.
    static toRutinaDetalle(
        rutina: Rutina
    ): RutinaDetalleResponse {
        return {
            idRutina: this.idPersistido(rutina.getId()),
            // Estado calculado a partir de sus ejercicios.
            completada: rutina.estaCompletada(),
            ejercicios: rutina.getEjercicios().map(
                ejercicio => this.toEjercicioDetalle(ejercicio)
            )
        };
    }

    // HU-03: información resumida para listar entrenamientos.
    static toResumen(
        entrenamiento: Entrenamiento
    ): EntrenamientoResumenResponse {
        return {
            idEntrenamiento: this.idPersistido(
                entrenamiento.getId()
            ),
            tipoEntrenamiento: entrenamiento.getTipo(),
            fechaInicio: entrenamiento.getFechaInicio()
                .toISOString().slice(0, 10),
            fechaFin: entrenamiento.getFechaFin()
                ?.toISOString().slice(0, 10) ?? null,
              fechaPelea: entrenamiento.getFechaPelea()?.toISOString().slice(0, 10) ?? null,
            // Estado calculado desde la entidad de dominio.
            estado: entrenamiento.getEstado()
        };
    }

    // HU-03: mostrar toda la planificación.
    static toDetalle(
        entrenamiento: Entrenamiento,
        puedeEditar = false
    ): EntrenamientoDetalleResponse {
        return {
            // Reutilizar los datos generales del entrenamiento.
            ...this.toResumen(entrenamiento),
            puedeEditar,
            rutinas: entrenamiento.getRutinas().map(
                rutina => this.toRutinaDetalle(rutina)
            ),
            // Reutilizar el mapper de objetivos de la HU-02.
            objetivos: entrenamiento.getObjetivos().map(
                objetivo => this.toObjetivoResponse(objetivo)
            )
        };
    }

    // HU-05: respuesta después de ajustar un entrenamiento.
    static toAjusteResponse(
        entrenamiento: Entrenamiento,
        advertencias: AdvertenciaLesionResponse[]
    ): AjustarEntrenamientoResponse {
        return {
            ...this.toDetalle(entrenamiento, true),
            advertencias
        };
    }

    // HU-05: respuesta al agregar una rutina.
    static toAgregarRutinaResponse(
        rutina: Rutina,
        entrenamientoId: number
    ): AgregarRutinaResponse {
        return {
            idRutina: this.idPersistido(rutina.getId()),
            entrenamientoId,
            ejercicios: rutina.getEjercicios().map(e => ({
                idEjercicio: this.idPersistido(e.getId()),
                nombre: e.getNombre(),
                completado: e.fueCompletado()
            }))
        };
    }

    // HU-05: respuesta al modificar una rutina.
    static toAjustarRutinaResponse(
        rutina: Rutina,
        entrenamientoId: number
    ): AjustarRutinaResponse {
        return {
            ...this.toRutinaDetalle(rutina),
            entrenamientoId
        };
    }
}
