import type { TipoEntrenamiento } from '../enums';
import type { CrearRutinaInput } from './crear-rutina.input';

export interface CrearEntrenamientoInput {
  boxeadorId: number; //boxeador que recibirá el entrenamiento
  tipoEntrenamiento: TipoEntrenamiento;
  fechaInicio: Date;
  fechaFin: Date | null;
  fechaPelea: Date | null;
  rutinas: CrearRutinaInput[];

  // Identificador obtenido del usuario autenticado.
  // No debe ser proporcionado libremente por el frontend.
  entrenadorId?: number;
}