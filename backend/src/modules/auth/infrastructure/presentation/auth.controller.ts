import { Body, Controller, HttpCode, HttpStatus, Post, UseGuards } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';

import { AuthFacade } from '../../application/facades';
import { RegistrarUsuarioDto, AutenticarUsuarioDto } from '../../application/dtos';
import { UsuarioResponse, AutenticarUsuarioResponse } from '../../application/responses';

// Límite por IP solo en /auth (10 solicitudes por minuto y ruta) contra fuerza bruta.
@UseGuards(ThrottlerGuard)
@Controller('auth')
export class AuthController {
    constructor(
        private readonly authFacade: AuthFacade
    ) {}

    @Post('registro')
    async registrar(@Body() body: RegistrarUsuarioDto): Promise<UsuarioResponse> {
        return this.authFacade.registrar(body);
    }

    @Post('login')
    @HttpCode(HttpStatus.OK)
    async login(@Body() body: AutenticarUsuarioDto): Promise<AutenticarUsuarioResponse> {
        return this.authFacade.login(body);
    }
}
