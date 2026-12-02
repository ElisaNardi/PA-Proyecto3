//para construir un ejercicio necesitamos conocer determinados datos
export interface CrearEjercicioInput {
    nombre: string;
    descripcion: string ;
    series: number;
    repeticiones: number | null;
    duracionSegundos: number | null;
    peso: number | null
}
