import { Test, TestingModule } from '@nestjs/testing';

import { Rol } from '../../../../../shared/domain/enums';
import { JwtAuthGuard, RolesGuard } from '../../../../../shared/infrastructure/security/guards';
import { JwtPayload } from '../../../../../shared/infrastructure/security/interfaces';

import { LesionesFacade } from '../../../application/facades';
import { RegistrarLesionDto } from '../../../application/dtos';
import { ActualizarEstadoLesionResponse, LesionDetalleResponse, LesionResponse } from '../../../application/responses';
import { EstadoLesion, Gravedad } from '../../../domain/enums';

import { LesionesController } from './lesiones.controller';

const boxeadorAutenticado: JwtPayload = { sub: 7, rol: Rol.BOXEADOR };
const entrenadorAutenticado: JwtPayload = { sub: 3, rol: Rol.ENTRENADOR };

const lesionResponse: LesionResponse = {
    idLesion: 5,
    zona: 'HOMBRO',
    descripcion: 'Molestia al levantar el brazo',
    gravedad: Gravedad.MODERADA,
    estado: EstadoLesion.ACTIVA,
    fecha: '2026-10-20'
};

describe('LesionesController', () => {
    let controller: LesionesController;
    let consultarLesiones: jest.MockedFunction<LesionesFacade['consultarLesiones']>;
    let registrarLesion: jest.MockedFunction<LesionesFacade['registrarLesion']>;
    let obtenerLesion: jest.MockedFunction<LesionesFacade['obtenerLesion']>;
    let actualizarEstadoLesion: jest.MockedFunction<LesionesFacade['actualizarEstadoLesion']>;

    beforeEach(async () => {
        consultarLesiones = jest.fn();
        registrarLesion = jest.fn();
        obtenerLesion = jest.fn();
        actualizarEstadoLesion = jest.fn();

        const module: TestingModule = await Test.createTestingModule({
            controllers: [LesionesController],
            providers: [
                {
                    provide: LesionesFacade,
                    useValue: { consultarLesiones, registrarLesion, obtenerLesion, actualizarEstadoLesion }
                }
            ]
        })
            .overrideGuard(JwtAuthGuard).useValue({ canActivate: () => true })
            .overrideGuard(RolesGuard).useValue({ canActivate: () => true })
            .compile();

        controller = module.get<LesionesController>(LesionesController);
    });

    describe('consultarLesiones', () => {
        it('delega el id de la ruta, sub, rol y el filtro de estado', async () => {
            const respuesta = [lesionResponse];
            consultarLesiones.mockResolvedValue(respuesta);

            await expect(controller.consultarLesiones(7, entrenadorAutenticado, { estado: EstadoLesion.ACTIVA })).resolves.toBe(respuesta);
            expect(consultarLesiones).toHaveBeenCalledWith(7, 3, Rol.ENTRENADOR, EstadoLesion.ACTIVA);
        });

        it('sin filtro delega estado undefined', async () => {
            consultarLesiones.mockResolvedValue([]);

            await controller.consultarLesiones(7, boxeadorAutenticado, {});

            expect(consultarLesiones).toHaveBeenCalledWith(7, 7, Rol.BOXEADOR, undefined);
        });
    });

    it('registrarLesion delega el id de la ruta, el sub del autenticado y el body', async () => {
        const body: RegistrarLesionDto = {
            zona: 'HOMBRO',
            descripcion: 'Molestia al levantar el brazo',
            gravedad: Gravedad.MODERADA,
            fecha: '2026-10-20'
        };
        registrarLesion.mockResolvedValue(lesionResponse);

        await expect(controller.registrarLesion(7, boxeadorAutenticado, body)).resolves.toBe(lesionResponse);
        expect(registrarLesion).toHaveBeenCalledWith(7, 7, body);
    });

    it('obtenerLesion delega el id de la lesión, sub y rol', async () => {
        const respuesta: LesionDetalleResponse = { ...lesionResponse, cambios: [] };
        obtenerLesion.mockResolvedValue(respuesta);

        await expect(controller.obtenerLesion(5, entrenadorAutenticado)).resolves.toBe(respuesta);
        expect(obtenerLesion).toHaveBeenCalledWith(5, 3, Rol.ENTRENADOR);
    });

    it('actualizarEstadoLesion delega el id de la lesión, el sub del autenticado y el body', async () => {
        const body = { estado: EstadoLesion.RECUPERADA };
        const respuesta: ActualizarEstadoLesionResponse = { idLesion: 5, estado: EstadoLesion.RECUPERADA, cambios: [] };
        actualizarEstadoLesion.mockResolvedValue(respuesta);

        await expect(controller.actualizarEstadoLesion(5, boxeadorAutenticado, body)).resolves.toBe(respuesta);
        expect(actualizarEstadoLesion).toHaveBeenCalledWith(5, 7, body);
    });
});
