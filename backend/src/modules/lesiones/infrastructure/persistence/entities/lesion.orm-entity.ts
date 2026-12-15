import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';

import { BoxeadorOrmEntity } from '../../../../usuarios/infrastructure/persistence/entities';

import { Gravedad } from '../../../domain/enums';
import { LONGITUD_MAXIMA_DESCRIPCION, LONGITUD_MAXIMA_ZONA } from '../../../domain/constants';

@Entity('lesiones')
@Index('idx_lesiones_boxeador', ['boxeadorId'])
export class LesionOrmEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  boxeadorId!: number;

  @ManyToOne(() => BoxeadorOrmEntity)
  @JoinColumn({ name: 'boxeadorId' })
  boxeador!: BoxeadorOrmEntity;

  @Column({ type: 'varchar', length: LONGITUD_MAXIMA_DESCRIPCION })
  descripcion!: string;

  @Column({ type: 'varchar', length: LONGITUD_MAXIMA_ZONA })
  zona!: string;

  @Column({ type: 'enum', enum: Gravedad })
  gravedad!: Gravedad;

  @Column({ type: 'timestamp' })
  fecha!: Date;
}
