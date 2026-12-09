import { CategoriaPeso } from '../enums';

const TOPES: [number, CategoriaPeso][] = [
  [50.8, CategoriaPeso.MOSCA], [53.5, CategoriaPeso.GALLO], [57.2, CategoriaPeso.PLUMA],
  [61.2, CategoriaPeso.LIGERO], [66.7, CategoriaPeso.WELTER], [72.6, CategoriaPeso.MEDIANO],
  [79.4, CategoriaPeso.SEMIPESADO], [90.7, CategoriaPeso.CRUCERO],
];
export function categoriaPesoPara(pesoKg: number): CategoriaPeso {
  return TOPES.find(([tope]) => pesoKg <= tope)?.[1] ?? CategoriaPeso.PESADO;
}