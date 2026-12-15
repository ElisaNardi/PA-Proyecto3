import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { BoxeadorOrmEntity } from '../../../../usuarios/infrastructure/persistence/entities';
import { EntrenadorOrmEntity } from'../../../../usuarios/infrastructure/persistence/entities';
import { TipoEntrenamiento } from '../../../domain/enums';

@Entity('entrenamientos')
@Index('idx_entrenamientos_boxeador', ['boxeadorId', 'fechaInicio'])
export class EntrenamientoOrmEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  boxeadorId!: number;

  @ManyToOne(() => BoxeadorOrmEntity)
  @JoinColumn({ name: 'boxeadorId' })
  boxeador!: BoxeadorOrmEntity;

  @Column({ type: 'enum', enum: TipoEntrenamiento })
  tipo!: TipoEntrenamiento;

  @Column({ type: 'timestamp' })
  fechaInicio!: Date;

  @Column({ type: 'timestamp', nullable: true })
  fechaFin!: Date | null;

  @Column({ type: 'timestamp', nullable: true })
  fechaPelea!: Date | null;

  // Entrenador responsable de la planificación.
  // Nullable para mantener compatibilidad con registros anteriores.
  @Column({ type: 'int', nullable: true })
  entrenadorId!: number | null;

  // Relación entre el entrenamiento y el entrenador que lo asignó.
  @ManyToOne(() => EntrenadorOrmEntity, { nullable: true })
  @JoinColumn({ name: 'entrenadorId' })
  entrenador!: EntrenadorOrmEntity | null;

}
