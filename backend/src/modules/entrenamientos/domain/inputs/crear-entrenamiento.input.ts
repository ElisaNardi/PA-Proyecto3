import type { TipoEntrenamiento } from '../enums';
import type { CrearRutinaInput } from './crear-rutina.input';
import type { CrearObjetivoInput } from './crear-objetivo.input';

export interface CrearEntrenamientoInput {
  boxeadorId: number; //boxeador que recibirá el entrenamiento
  tipoEntrenamiento: TipoEntrenamiento;
  fechaInicio: Date;
  fechaFin: Date | null;
  fechaPelea: Date | null;
  rutinas: CrearRutinaInput[];
  objetivos?: CrearObjetivoInput[];

  // Identificador obtenido del usuario autenticado.
  // No debe ser proporcionado libremente por el frontend.
  entrenadorId?: number;
}
