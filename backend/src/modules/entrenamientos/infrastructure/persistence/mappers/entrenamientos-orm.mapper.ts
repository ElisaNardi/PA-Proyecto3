import { Entrenamiento, Rutina, Ejercicio } from '../../../domain/entities';
import { EntrenamientoOrmEntity, RutinaOrmEntity, EjercicioOrmEntity } from '../entities';
import { Medida } from '../../../../../shared/domain/value-objects';
import { Objetivo } from '../../../domain/entities';
import { ObjetivoOrmEntity } from '../entities';

export class EntrenamientosOrmMapper {
   
    //Dominio → ORM
   // Transforma el entrenamiento del dominio en una entidad ORM.
static entrenamientoToOrm(entrenamiento: Entrenamiento ): EntrenamientoOrmEntity {
        const orm = new EntrenamientoOrmEntity();
        const id = entrenamiento.getId();
        // Si ya tiene ID, corresponde a un entrenamiento existente.
        // Si es null, PostgreSQL generará uno nuevo.
        if (id !== null) {
            orm.id = id;
        }
        orm.boxeadorId = entrenamiento.getBoxeadorId();
        orm.entrenadorId = entrenamiento.getEntrenadorId();
        orm.tipo = entrenamiento.getTipo();
        orm.fechaInicio = entrenamiento.getFechaInicio();
        orm.fechaFin = entrenamiento.getFechaFin();
        orm.fechaPelea = entrenamiento.getFechaPelea();
        return orm;
    }

    // Transforma una rutina para su persistencia.
    // rutinaId es opcional porque una rutina nueva aún no tiene ID.
    static rutinaToOrm(
        entrenamientoId: number,
        rutinaId: number | null = null
    ): RutinaOrmEntity {
        const orm = new RutinaOrmEntity();
        if (rutinaId !== null) {
            orm.id = rutinaId;
        }
        // Clave foránea que relaciona la rutina con el entrenamiento.
        orm.entrenamientoId = entrenamientoId;
        return orm;
    }
    
    //Dominio → ORM
    // Transforma el ejercicio del dominio a su representación ORM.
    // Conserva tanto los parámetros planificados como los realizados.
    static ejercicioToOrm(
        ejercicio: Ejercicio,
        rutinaId: number
    ): EjercicioOrmEntity {
        const orm = new EjercicioOrmEntity();
        const id = ejercicio.getId();
        // Mantener el identificador si el ejercicio ya existe.
        if (id !== null) {
            orm.id = id;
        }
        // Asociación con la rutina.
        orm.rutinaId = rutinaId;
        // Parámetros planificados por el entrenador.
        orm.nombre = ejercicio.getNombre();
        orm.descripcion = ejercicio.getDescripcion();
        orm.series = ejercicio.getSeries();
        orm.repeticiones = ejercicio.getRepeticiones();
        orm.duracionSegundos = ejercicio.getDuracionSegundos();
        orm.peso = ejercicio.getPeso();
        // Datos reales registrados por el boxeador.
        orm.completado = ejercicio.fueCompletado();
        orm.pesoRealizado = ejercicio.getPesoRealizado();
        orm.repeticionesRealizadas =
            ejercicio.getRepeticionesRealizadas();
        orm.segundosRealizados =
            ejercicio.getSegundosRealizados();
        return orm;
    }
    
    //ORM → Dominio
    // Reconstruye el ejercicio del dominio conservando
    // la planificación y el cumplimiento almacenado.
    static ejercicioToDomain(
        orm: EjercicioOrmEntity
    ): Ejercicio {
        return new Ejercicio(
            orm.id,
            orm.nombre,
            orm.descripcion,
            orm.repeticiones,
            orm.duracionSegundos,
            orm.series,
            // Se reconstituye sin validar: lo persistido se asume cierto.
            orm.peso === null
                ? null
                : Medida.reconstituir(orm.peso),
            orm.completado,
            orm.pesoRealizado === null
                ? null
                : Medida.reconstituir(orm.pesoRealizado),
            orm.repeticionesRealizadas,
            orm.segundosRealizados
        );
    }
    
    //ORM → Dominio
    static rutinaToDomain(
        orm: RutinaOrmEntity,
        ejercicios: EjercicioOrmEntity[]
    ): Rutina {
        return new Rutina(
            orm.id,
            ejercicios.map(e => this.ejercicioToDomain(e))
        );
    }
   
    // Reconstruye el agregado completo utilizando los datos
    // recuperados de PostgreSQL.
    static toDomain(
        orm: EntrenamientoOrmEntity,
        rutinas: Rutina[],
        objetivos: Objetivo[] = []
    ): Entrenamiento {

        return new Entrenamiento(
            orm.id,
            orm.boxeadorId,
            orm.tipo,
            rutinas,
            objetivos,
            orm.fechaInicio,
            orm.fechaFin,
            orm.fechaPelea,
            orm.entrenadorId
        );
    }
  
    // Transforma un objetivo del dominio en una entidad de persistencia.
    static objetivoToOrm(
        objetivo: Objetivo,
        entrenamientoId: number
    ): ObjetivoOrmEntity {
    const orm = new ObjetivoOrmEntity();
    const id = objetivo.getId();
    // Si ya existe un ID, estamos trabajando con un objetivo existente.
    // Si no existe, PostgreSQL generará uno al insertarlo.
    if (id !== null) {
        orm.id = id;
    }
    // Asociar el objetivo con su entrenamiento.
    orm.entrenamientoId = entrenamientoId;
    // Transformar los atributos del dominio a columnas ORM.
    orm.descripcion = objetivo.getDescripcion();
    orm.pesoObjetivo = objetivo.getPesoObjetivo();
    return orm;
    }

    // Reconstruye un objetivo del dominio a partir de los datos
    // recuperados de la base de datos.
    static objetivoToDomain(
        orm: ObjetivoOrmEntity
    ): Objetivo {

    return new Objetivo(
        orm.id,
        orm.descripcion,
        orm.pesoObjetivo === null ? null : Medida.reconstituir(orm.pesoObjetivo)
    );
    }
}