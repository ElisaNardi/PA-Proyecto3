import { ExecutionContext, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";

import { Rol } from "../../../domain/enums";
import { JwtPayload } from "../interfaces";

import { JwtAuthGuard } from "./jwt-auth.guard";

interface RequestFalso {
    headers: Record<string, string | undefined>;
    user?: JwtPayload;
}

const crearContexto = (request: RequestFalso): ExecutionContext => ({
    switchToHttp: () => ({
        getRequest: () => request
    })
}) as unknown as ExecutionContext;

describe('JwtAuthGuard', () => {
    let verifyAsync: jest.Mock;
    let guard: JwtAuthGuard;

    beforeEach(() => {
        verifyAsync = jest.fn();
        guard = new JwtAuthGuard({ verifyAsync } as unknown as JwtService);
    });

    it('lanza 401 si no hay header Authorization, sin verificar', async () => {
        await expect(guard.canActivate(crearContexto({ headers: {} }))).rejects.toThrow(UnauthorizedException);
        expect(verifyAsync).not.toHaveBeenCalled();
    });

    it.each([
        ['Basic', 'Basic dXNlcjpwYXNz'],
        ['en minúsculas', 'bearer token'],
        ['sin token', 'Bearer'],
        ['solo el token', 'token.sin.tipo']
    ])('lanza 401 si el header no es un Bearer válido (%s), sin verificar', async (_, authorization) => {
        await expect(guard.canActivate(crearContexto({ headers: { authorization } }))).rejects.toThrow(UnauthorizedException);
        expect(verifyAsync).not.toHaveBeenCalled();
    });

    it('lanza 401 si verifyAsync rechaza el token, sin cargar el usuario', async () => {
        verifyAsync.mockRejectedValue(new Error('jwt expired'));
        const request: RequestFalso = { headers: { authorization: 'Bearer token.vencido' } };

        await expect(guard.canActivate(crearContexto(request))).rejects.toThrow(UnauthorizedException);
        expect(verifyAsync).toHaveBeenCalledWith('token.vencido');
        expect(request.user).toBeUndefined();
    });

    it('con un token válido devuelve true y carga el payload en request.user', async () => {
        const payload: JwtPayload = { sub: 7, rol: Rol.BOXEADOR };
        verifyAsync.mockResolvedValue(payload);
        const request: RequestFalso = { headers: { authorization: 'Bearer token.valido' } };

        await expect(guard.canActivate(crearContexto(request))).resolves.toBe(true);
        expect(verifyAsync).toHaveBeenCalledWith('token.valido');
        expect(request.user).toEqual(payload);
    });
});
