import { JwtService } from '@nestjs/jwt';

import { Rol } from '../../../../shared/domain/enums';

import { JwtGeneradorToken } from './jwt-generador-token.adapter';

describe('JwtGeneradorToken', () => {
    it('firma el payload { sub, rol } y devuelve el token', () => {
        const sign = jest.fn().mockReturnValue('jwt.token.firmado');
        const generador = new JwtGeneradorToken({ sign } as unknown as JwtService);

        expect(generador.generar({ idUsuario: 7, rol: Rol.BOXEADOR })).toBe('jwt.token.firmado');
        expect(sign).toHaveBeenCalledWith({ sub: 7, rol: Rol.BOXEADOR });
    });
});
