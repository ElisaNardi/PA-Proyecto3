import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

import { type JwtPayload } from '../../../../shared/infrastructure/security/interfaces';

import { type DatosToken, type IGeneradorToken } from '../../application/ports';

@Injectable()
export class JwtGeneradorToken implements IGeneradorToken {
    constructor(
        private readonly jwtService: JwtService
    ) {}

    generar(datos: DatosToken): string {
        const payload: JwtPayload = { sub: datos.idUsuario, rol: datos.rol };
        return this.jwtService.sign(payload);
    }
}
