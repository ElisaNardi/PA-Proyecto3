import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { EntrenamientoOrmEntity } from './entrenamiento.orm-entity';

@Entity('rutinas')
@Index('idx_rutinas_entrenamiento', ['entrenamientoId'])
export class RutinaOrmEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  entrenamientoId!: number;

  @ManyToOne(() => EntrenamientoOrmEntity)
  @JoinColumn({ name: 'entrenamientoId' })
  entrenamiento!: EntrenamientoOrmEntity;
}
