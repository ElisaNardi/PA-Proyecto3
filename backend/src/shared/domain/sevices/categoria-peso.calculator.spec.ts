import { CategoriaPeso } from '../enums';
import { categoriaPesoPara } from './categoria-peso.calculator';
describe('categoriaPesoPara', () => {
  it.each([
    [50, CategoriaPeso.MOSCA],
    [50.8, CategoriaPeso.MOSCA],       
    [50.9, CategoriaPeso.GALLO],
    [61.2, CategoriaPeso.LIGERO],
    [120, CategoriaPeso.PESADO],
  ])('%p kg -> %s', (peso, esperada) => {
    expect(categoriaPesoPara(peso)).toBe(esperada);
  });
});