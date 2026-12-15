import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';

import { DecimalColumn } from '../../../../../shared/infrastructure/persistence/decorators';
import { CategoriaPeso } from '../../../../../shared/domain/enums';

import { BoxeadorOrmEntity } from '../../../../usuarios/infrastructure/persistence/entities';

@Entity('mediciones_fisicas')
@Index('idx_mediciones_boxeador_fecha', ['boxeadorId', 'fecha'])
export class MedicionFisicaOrmEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  boxeadorId!: number;

  @ManyToOne(() => BoxeadorOrmEntity)
  @JoinColumn({ name: 'boxeadorId' })
  boxeador!: BoxeadorOrmEntity;

  @Column({ type: 'timestamp' })
  fecha!: Date;

  @DecimalColumn({ precision: 5, scale: 2 })
  peso!: number;

  @DecimalColumn({ precision: 5, scale: 2 })
  altura!: number;

  @DecimalColumn({ precision: 5, scale: 2, nullable: true })
  porcentajeGrasa!: number | null;

  @DecimalColumn({ precision: 5, scale: 2, nullable: true })
  perimetroBrazo!: number | null;

  @DecimalColumn({ precision: 5, scale: 2, nullable: true })
  perimetroCintura!: number | null;

  @DecimalColumn({ precision: 5, scale: 2, nullable: true })
  perimetroCadera!: number | null;

  @DecimalColumn({ precision: 5, scale: 2, nullable: true })
  perimetroPecho!: number | null;

  @DecimalColumn({ precision: 5, scale: 2, nullable: true })
  perimetroMuslo!: number | null;

  @DecimalColumn({ precision: 5, scale: 2, nullable: true })
  perimetroPantorrilla!: number | null;

  @DecimalColumn({ precision: 5, scale: 2, nullable: true })
  envergadura!: number | null;

  @Column({ type: 'enum', enum: CategoriaPeso })
  categoriaPeso!: CategoriaPeso;
}
