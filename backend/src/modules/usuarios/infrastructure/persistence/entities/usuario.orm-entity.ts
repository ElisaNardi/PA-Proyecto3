import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

import { Rol } from '../../../../../shared/domain/enums';

import { LONGITUD_MAXIMA_EMAIL, LONGITUD_MAXIMA_NOMBRE } from '../../../domain/constants';

@Entity('usuarios')
export class UsuarioOrmEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'varchar', length: LONGITUD_MAXIMA_NOMBRE })
  nombre!: string;

  @Column({ type: 'varchar', length: LONGITUD_MAXIMA_EMAIL, unique: true })
  email!: string;

  @Column({ type: 'varchar', length: 255 })
  passwordHash!: string;

  @Column({ type: 'enum', enum: Rol })
  rol!: Rol;
}
