import {MedicionesFactory} from "../factories/mediciones.factory";
describe('MedicionFisica.diferenciaCon', () => {
  const crear = (peso: number, grasa: number | null) =>
    MedicionesFactory.create({
      boxeadorId: 1, fecha: new Date('2026-01-10'), peso, altura: 170, porcentajeGrasa: grasa,
    });

  it('calcula la diferencia de peso y de grasa', () => {
    const dif = crear(65, 12).diferenciaCon(crear(70, 15));
    expect(dif.peso).toBe(-5);
    expect(dif.porcentajeGrasa).toBe(-3);
  });
  it('devuelve null si falta el dato en alguna de las dos', () => {
    expect(crear(65, null).diferenciaCon(crear(70, 15)).porcentajeGrasa).toBeNull();
  });
});