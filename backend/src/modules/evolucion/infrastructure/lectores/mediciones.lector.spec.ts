import { type MedicionFisica } from "../../../monitoreo/domain/entities/medicion-fisica.entity";
import { type IMedicionesRepository } from "../../../monitoreo/domain/ports/mediciones-repository.port";

import { MedicionesLector } from "./mediciones.lector";

describe('MedicionesLector', () => {
    const findByBoxeador = jest.fn<ReturnType<IMedicionesRepository['findByBoxeador']>, Parameters<IMedicionesRepository['findByBoxeador']>>();
    const repositorio: IMedicionesRepository = {
        save: jest.fn(),
        findByBoxeador,
        findUltimaPorBoxeadores: jest.fn()
    };
    const lector = new MedicionesLector(repositorio);

    beforeEach(() => {
        findByBoxeador.mockReset();
    });

    it('devuelve fecha y peso de cada medición, en el orden que da Monitoreo', async () => {
        findByBoxeador.mockResolvedValue([
            { fecha: new Date('2026-09-01'), peso: 70, altura: 1.75 },
            { fecha: new Date('2026-10-26'), peso: 67.2, altura: 1.75 }
        ] as unknown as MedicionFisica[]);

        const pesos = await lector.findPesosEntre(7, new Date('2026-09-01'), new Date('2026-10-26'));

        expect(pesos).toEqual([
            { fecha: new Date('2026-09-01'), peso: 70 },
            { fecha: new Date('2026-10-26'), peso: 67.2 }
        ]);
    });

    it('incluye todo el día "hasta" y no pone límite inferior si no hay "desde"', async () => {
        findByBoxeador.mockResolvedValue([]);

        await lector.findPesosEntre(7, null, new Date('2026-10-26'));

        expect(findByBoxeador).toHaveBeenCalledWith(7, undefined, new Date('2026-10-26T23:59:59.999Z'));
    });
});
