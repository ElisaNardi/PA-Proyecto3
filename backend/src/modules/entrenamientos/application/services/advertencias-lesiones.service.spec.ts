import { AdvertenciasLesionesService } from
    './advertencias-lesiones.service';

import { LesionesFacade } from
    '../../../lesiones/application/facades';

import { EstadoLesion } from
    '../../../lesiones/domain/enums';

import { Rol } from '../../../../shared/domain/enums';


describe('AdvertenciasLesionesService', () => {

    const lesionesFacade = {
        consultarLesiones: jest.fn()
    };

    let service: AdvertenciasLesionesService;


    beforeEach(() => {

        jest.resetAllMocks();

        service = new AdvertenciasLesionesService(
            lesionesFacade as unknown as LesionesFacade
        );
    });


    // Si no existen lesiones, no se generan advertencias.
    it('debe devolver un array vacío cuando no hay lesiones activas', async () => {

        lesionesFacade.consultarLesiones.mockResolvedValue([]);

        const resultado = await service.obtener(7, 3);

        expect(resultado).toEqual([]);
    });


    // Transformar una lesión activa en una advertencia.
    it('debe generar una advertencia por cada lesión activa', async () => {

        lesionesFacade.consultarLesiones.mockResolvedValue([
            {
                idLesion: 5,
                zona: 'HOMBRO'
            }
        ]);

        const resultado = await service.obtener(7, 3);

        expect(resultado).toEqual([
            {
                tipo: 'LESION_ACTIVA',
                lesionId: 5,
                zona: 'HOMBRO',
                mensaje:
                    'El boxeador tiene una lesión activa en hombro.'
            }
        ]);
    });


    // Verificar que se consulta exclusivamente el estado ACTIVA.
    it('debe consultar las lesiones activas del boxeador', async () => {

        lesionesFacade.consultarLesiones.mockResolvedValue([]);

        await service.obtener(7, 3);

        expect(lesionesFacade.consultarLesiones)
            .toHaveBeenCalledWith(
                7,
                3,
                Rol.ENTRENADOR,
                EstadoLesion.ACTIVA
            );
    });
});