import { ExecutionContext } from "@nestjs/common";
import { Reflector } from "@nestjs/core";

import { Rol } from "../../../domain/enums";
import { ROLES_KEY } from "../decorators";

import { RolesGuard } from "./roles.guard";

const handler = () => undefined;
class ControllerFalso {}

const crearContexto = (rol: Rol): ExecutionContext => ({
    getHandler: () => handler,
    getClass: () => ControllerFalso,
    switchToHttp: () => ({
        getRequest: () => ({ user: { sub: 7, rol } })
    })
}) as unknown as ExecutionContext;

describe('RolesGuard', () => {
    let getAllAndOverride: jest.Mock;
    let guard: RolesGuard;

    beforeEach(() => {
        getAllAndOverride = jest.fn();
        guard = new RolesGuard({ getAllAndOverride } as unknown as Reflector);
    });

    it('lee la metadata de roles del handler y de la clase', () => {
        getAllAndOverride.mockReturnValue([Rol.BOXEADOR]);

        guard.canActivate(crearContexto(Rol.BOXEADOR));

        expect(getAllAndOverride).toHaveBeenCalledWith(ROLES_KEY, [handler, ControllerFalso]);
    });

    it.each([
        ['sin metadata', undefined],
        ['con lista vacía', []]
    ])('permite el acceso %s', (_, roles) => {
        getAllAndOverride.mockReturnValue(roles);

        expect(guard.canActivate(crearContexto(Rol.BOXEADOR))).toBe(true);
    });

    it('permite el acceso si el rol del usuario está incluido', () => {
        getAllAndOverride.mockReturnValue([Rol.ENTRENADOR, Rol.BOXEADOR]);

        expect(guard.canActivate(crearContexto(Rol.BOXEADOR))).toBe(true);
    });

    it('niega el acceso si el rol del usuario no está incluido', () => {
        getAllAndOverride.mockReturnValue([Rol.ENTRENADOR]);

        expect(guard.canActivate(crearContexto(Rol.BOXEADOR))).toBe(false);
    });
});
