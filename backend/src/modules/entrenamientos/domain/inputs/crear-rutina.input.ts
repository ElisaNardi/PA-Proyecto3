//Para construir una rutina nueva necesitamos los datos de sus ejercicios.
import type { CrearEjercicioInput } from './crear-ejercicio.input';

export interface CrearRutinaInput {
    ejercicios: CrearEjercicioInput[];
}
