import { MedicionFisica } from '../entities/medicion-fisica.entity';

export const MEDICIONES_REPOSITORY_TOKEN = Symbol('MEDICIONES_REPOSITORY_TOKEN');
export interface IMedicionesRepository {
  save(m: MedicionFisica): Promise<MedicionFisica>;
  findByBoxeador(boxeadorId: number, desde?: Date, hasta?: Date): Promise<MedicionFisica[]>; // fecha ASC
  findUltimaPorBoxeadores(ids: number[]): Promise<MedicionFisica[]>;
}