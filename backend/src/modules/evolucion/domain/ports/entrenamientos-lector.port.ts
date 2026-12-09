export const ENTRENAMIENTOS_LECTOR_TOKEN = Symbol('IEntrenamientosLector');

export interface RutinaAsignada {
    completada: boolean;
}

// Lo que Evolución necesita saber de Entrenamientos.
export interface IEntrenamientosLector {
    // Fecha de inicio del entrenamiento más antiguo que tenga rutinas (null si no hay). Consulta liviana: MIN(fechaInicio).
    findFechaPrimeraRutina(boxeadorId: number): Promise<Date | null>;

    // Rutinas asignadas al boxeador en el período. "completada" sale de Rutina.estaCompletada().
    findRutinasEntre(boxeadorId: number, desde: Date, hasta: Date): Promise<RutinaAsignada[]>;

    // Peso objetivo del objetivo vigente (null si el boxeador no tiene objetivo cargado).
    findPesoObjetivoVigente(boxeadorId: number, fecha: Date): Promise<number | null>;
}
