import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';

import { CrearMedicionDto } from './crear-medicion.dto';

const valida = { peso: 70, altura: 175 };

const errores = async (plano: object): Promise<string[]> => {
  const lista = await validate(plainToInstance(CrearMedicionDto, plano), { whitelist: true, forbidNonWhitelisted: true });
  const aplanar = (e: (typeof lista)[number], prefijo = ''): string[] => [
    ...Object.values(e.constraints ?? {}).map((m) => `${prefijo}${e.property}: ${m}`),
    ...(e.children ?? []).flatMap((h) => aplanar(h, `${prefijo}${e.property}.`)),
  ];
  return lista.flatMap((e) => aplanar(e));
};

// campo, mínimo, máximo
const campos: [string, (valor: number) => object, number, number][] = [
  ['peso', (v) => ({ ...valida, peso: v }), 30, 250],
  ['altura', (v) => ({ ...valida, altura: v }), 100, 250],
  ['porcentajeGrasa', (v) => ({ ...valida, porcentajeGrasa: v }), 0, 100],
  ['envergadura', (v) => ({ ...valida, envergadura: v }), 100, 250],
  ...['brazo', 'pecho', 'cintura', 'cadera', 'muslo', 'pantorrilla'].map(
    (p): [string, (valor: number) => object, number, number] => [`perimetros.${p}`, (v) => ({ ...valida, perimetros: { [p]: v } }), 10, 300],
  ),
];

describe('CrearMedicionDto', () => {
  it('acepta una medición mínima y una completa', async () => {
    await expect(errores(valida)).resolves.toEqual([]);
    await expect(errores({
      ...valida, porcentajeGrasa: 15.5, envergadura: 180,
      perimetros: { brazo: 32, pecho: 100, cintura: 80, cadera: 95, muslo: 55, pantorrilla: 38 },
    })).resolves.toEqual([]);
  });

  it('ya no acepta categoriaPeso del cliente', async () => {
    const e = await errores({ ...valida, categoriaPeso: 'MOSCA' });
    expect(e).toEqual(['categoriaPeso: property categoriaPeso should not exist']);
  });

  it.each(campos)('%s: acepta el límite exacto y rechaza +/-0.01', async (_campo, armar, min, max) => {
    await expect(errores(armar(min))).resolves.toEqual([]);
    await expect(errores(armar(max))).resolves.toEqual([]);
    expect(await errores(armar(+(max + 0.01).toFixed(2)))).toHaveLength(1);
    if (min > 0) {
      expect(await errores(armar(+(min - 0.01).toFixed(2)))).toHaveLength(1);
    } else {
      expect(await errores(armar(-0.01))).toHaveLength(1);
    }
  });

  it.each(campos)('%s: rechaza 3 decimales y acepta 2', async (_campo, armar, min) => {
    expect(await errores(armar(min + 0.001))).toHaveLength(1);
    await expect(errores(armar(min + 0.01))).resolves.toEqual([]);
  });

  it('los mensajes están en español e indican el rango', async () => {
    expect(await errores({ ...valida, peso: 0 })).toEqual(['peso: El peso debe ser como mínimo 30 kg']);
    expect(await errores({ ...valida, altura: 300 })).toEqual(['altura: La altura debe ser como máximo 250 cm']);
    expect(await errores({ ...valida, peso: 70.123 })).toEqual(['peso: El peso debe ser un número con hasta 2 decimales']);
    expect(await errores({ ...valida, perimetros: { brazo: 5 } })).toEqual(['perimetros.brazo: El perímetro de brazo debe ser como mínimo 10 cm']);
  });

  it.each([NaN, Infinity, '70', null])('peso con valor no numérico %p es rechazado', async (peso) => {
    expect((await errores({ ...valida, peso })).length).toBeGreaterThan(0);
  });

  it('un valor 0 en peso no llega al dominio (la API lo rechaza con rango)', async () => {
    expect(await errores({ ...valida, peso: 0 })).toHaveLength(1);
  });
});
