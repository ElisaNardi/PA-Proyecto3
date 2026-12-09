import { Test, TestingModule } from '@nestjs/testing';
import { ThrottlerGuard } from '@nestjs/throttler';

import { Rol } from '../../../../shared/domain/enums';

import { Sexo } from '../../../usuarios/domain/enums';

import { AuthFacade } from '../../application/facades';
import { AutenticarUsuarioDto, RegistrarUsuarioDto } from '../../application/dtos';
import { AutenticarUsuarioResponse, UsuarioResponse } from '../../application/responses';

import { AuthController } from './auth.controller';

describe('AuthController', () => {
    let controller: AuthController;
    let registrar: jest.MockedFunction<AuthFacade['registrar']>;
    let login: jest.MockedFunction<AuthFacade['login']>;

    beforeEach(async () => {
        registrar = jest.fn();
        login = jest.fn();

        const module: TestingModule = await Test.createTestingModule({
            controllers: [AuthController],
            providers: [
                { provide: AuthFacade, useValue: { registrar, login } }
            ]
        })
            .overrideGuard(ThrottlerGuard).useValue({ canActivate: () => true })
            .compile();

        controller = module.get<AuthController>(AuthController);
    });

    it('registrar delega el DTO en la facade y devuelve su respuesta', async () => {
        const dto: RegistrarUsuarioDto = {
            nombre: 'Juan',
            email: 'juan@evobox.com',
            password: 'secreta123',
            rol: Rol.BOXEADOR,
            sexo: Sexo.MASCULINO
        };
        const respuesta: UsuarioResponse = { idUsuario: 7, nombre: 'Juan', email: 'juan@evobox.com', rol: Rol.BOXEADOR };
        registrar.mockResolvedValue(respuesta);

        await expect(controller.registrar(dto)).resolves.toBe(respuesta);
        expect(registrar).toHaveBeenCalledWith(dto);
    });

    it('login delega el DTO en la facade y devuelve su respuesta', async () => {
        const dto: AutenticarUsuarioDto = { email: 'juan@evobox.com', password: 'secreta123' };
        const respuesta: AutenticarUsuarioResponse = {
            accessToken: 'jwt.token',
            usuario: { idUsuario: 7, nombre: 'Juan', rol: Rol.BOXEADOR }
        };
        login.mockResolvedValue(respuesta);

        await expect(controller.login(dto)).resolves.toBe(respuesta);
        expect(login).toHaveBeenCalledWith(dto);
    });
});
