import { Test, TestingModule } from '@nestjs/testing';

import { CategoriaPeso, Rol } from '../../../../../shared/domain/enums';
import { JwtAuthGuard, RolesGuard } from '../../../../../shared/infrastructure/security/guards';
import { JwtPayload } from '../../../../../shared/infrastructure/security/interfaces';

import { UsuariosFacade } from '../../../application/facades';
import { BoxeadorVinculadoResponse, PerfilBoxeadorResponse, VincularBoxeadorResponse } from '../../../application/responses';
import { Sexo } from '../../../domain/enums';

import { UsuariosController } from './usuarios.controller';

const entrenadorAutenticado: JwtPayload = { sub: 3, rol: Rol.ENTRENADOR };

describe('UsuariosController', () => {
    let controller: UsuariosController;
    let vincular: jest.MockedFunction<UsuariosFacade['vincular']>;
    let obtenerBoxeadores: jest.MockedFunction<UsuariosFacade['obtenerBoxeadores']>;
    let obtenerPerfilDeBoxeador: jest.MockedFunction<UsuariosFacade['obtenerPerfilDeBoxeador']>;

    beforeEach(async () => {
        vincular = jest.fn();
        obtenerBoxeadores = jest.fn();
        obtenerPerfilDeBoxeador = jest.fn();

        const module: TestingModule = await Test.createTestingModule({
            controllers: [UsuariosController],
            providers: [
                { provide: UsuariosFacade, useValue: { vincular, obtenerBoxeadores, obtenerPerfilDeBoxeador } }
            ]
        })
            .overrideGuard(JwtAuthGuard).useValue({ canActivate: () => true })
            .overrideGuard(RolesGuard).useValue({ canActivate: () => true })
            .compile();

        controller = module.get<UsuariosController>(UsuariosController);
    });

    it('vincular delega el id de la ruta, el sub del autenticado y el DTO', async () => {
        const respuesta: VincularBoxeadorResponse = { idEntrenador: 3, idBoxeador: 7, vinculadoEl: '2026-11-04' };
        vincular.mockResolvedValue(respuesta);
        const dto = { email: 'juan@evobox.com' };

        await expect(controller.vincular(3, entrenadorAutenticado, dto)).resolves.toBe(respuesta);
        expect(vincular).toHaveBeenCalledWith(3, 3, dto);
    });

    it('obtenerBoxeadores delega el id de la ruta y el sub del autenticado', async () => {
        const respuesta: BoxeadorVinculadoResponse[] = [{ idBoxeador: 7, nombre: 'Juan', categoria: CategoriaPeso.WELTER }];
        obtenerBoxeadores.mockResolvedValue(respuesta);

        await expect(controller.obtenerBoxeadores(9, entrenadorAutenticado)).resolves.toBe(respuesta);
        expect(obtenerBoxeadores).toHaveBeenCalledWith(9, 3);
    });

    it('obtenerPerfilBoxeador delega el id de la ruta, el sub y el rol del autenticado', async () => {
        const respuesta: PerfilBoxeadorResponse = {
            idBoxeador: 7,
            nombre: 'Juan',
            email: 'juan@evobox.com',
            sexo: Sexo.MASCULINO,
            categoria: null,
            pesoInicial: null,
            pesoActual: null,
            envergadura: null,
            alturaInicial: null,
            entrenadorId: 3
        };
        obtenerPerfilDeBoxeador.mockResolvedValue(respuesta);

        await expect(controller.obtenerPerfilBoxeador(7, entrenadorAutenticado)).resolves.toBe(respuesta);
        expect(obtenerPerfilDeBoxeador).toHaveBeenCalledWith(7, 3, Rol.ENTRENADOR);
    });
});
