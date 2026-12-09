import { AdvertenciasLesionesService } from'./advertencias-lesiones.service';
import { LesionesFacade } from'../../../lesiones/application/facades';
import { EstadoLesion } from '../../../lesiones/domain/enums';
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
                    'El boxeador tiene una lesión activa en hombro.',
                cantidadLesiones: 1
            }
        ]);
    });


    // B-05: una advertencia por zona, sin distinguir mayúsculas ni espacios de más.
    it('agrupa en una sola advertencia las lesiones activas de la misma zona', async () => {
        lesionesFacade.consultarLesiones.mockResolvedValue([
            { idLesion: 5, zona: 'Hombro' },
            { idLesion: 6, zona: 'hombro ' },
            { idLesion: 7, zona: 'HOMBRO' }
        ]);

        const resultado = await service.obtener(7, 3);

        expect(resultado).toEqual([
            {
                tipo: 'LESION_ACTIVA',
                lesionId: 7,
                zona: 'HOMBRO',
                mensaje: 'El boxeador tiene 3 lesiones activas en hombro.',
                cantidadLesiones: 3
            }
        ]);
    });

    it('mantiene una advertencia por cada zona distinta, en orden de aparición', async () => {
        lesionesFacade.consultarLesiones.mockResolvedValue([
            { idLesion: 1, zona: 'Rodilla' },
            { idLesion: 2, zona: 'Hombro' },
            { idLesion: 3, zona: ' rodilla' },
            { idLesion: 4, zona: 'Muñeca  derecha' },
            { idLesion: 5, zona: 'muñeca derecha' }
        ]);

        const resultado = await service.obtener(7, 3);

        expect(resultado.map((a) => [a.zona, a.cantidadLesiones, a.lesionId])).toEqual([
            ['rodilla', 2, 3],
            ['Hombro', 1, 2],
            ['muñeca derecha', 2, 5]
        ]);
        expect(resultado[0]!.mensaje).toBe('El boxeador tiene 2 lesiones activas en rodilla.');
        expect(resultado[1]!.mensaje).toBe('El boxeador tiene una lesión activa en hombro.');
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