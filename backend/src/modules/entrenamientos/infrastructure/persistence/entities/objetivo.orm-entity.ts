import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { DecimalColumn } from '../../../../../shared/infrastructure/persistence/decorators';
import { EntrenamientoOrmEntity } from './entrenamiento.orm-entity';

// Representación de la tabla objetivos en PostgreSQL.
@Entity('objetivos')
@Index('idx_objetivos_entrenamiento', ['entrenamientoId'])
export class ObjetivoOrmEntity {

    // Identificador autogenerado por la base de datos.
    @PrimaryGeneratedColumn()
    id!: number;

    // Clave foránea del entrenamiento al que pertenece el objetivo.
    @Column()
    entrenamientoId!: number;

    // Muchos objetivos pueden pertenecer a un mismo entrenamiento.
    @ManyToOne(() => EntrenamientoOrmEntity)
    @JoinColumn({ name: 'entrenamientoId' })
    entrenamiento!: EntrenamientoOrmEntity;

    // Descripción de la meta propuesta.
    @Column({ type: 'varchar', length: 255 })
    descripcion!: string;

    // Peso opcional: puede almacenarse como número decimal o NULL.
    @DecimalColumn({
        precision: 5,
        scale: 2,
        nullable: true
    })
    pesoObjetivo!: number | null;
}