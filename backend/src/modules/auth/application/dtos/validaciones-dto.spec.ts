import { plainToInstance } from "class-transformer";
import { validate } from "class-validator";

import { Rol } from "../../../../shared/domain/enums";

import { VincularBoxeadorDto } from "../../../usuarios/application/dtos";

import { AutenticarUsuarioDto } from "./autenticar-usuario.dto";
import { RegistrarUsuarioDto } from "./registrar-usuario.dto";

const registro = { nombre: 'Pedro', email: 'pedro@evobox.com', password: 'secreta123', rol: Rol.ENTRENADOR };

const errores = async (plano: object): Promise<Record<string, string[]>> => {
    const lista = await validate(plainToInstance(RegistrarUsuarioDto, plano));
    return Object.fromEntries(lista.map((e) => [e.property, Object.values(e.constraints ?? {})]));
};

describe('Registro: nombre', () => {
    it('hace trim del nombre', () => {
        expect(plainToInstance(RegistrarUsuarioDto, { ...registro, nombre: '  Pedro  ' }).nombre).toBe('Pedro');
    });

    it.each(['', '   '])('rechaza nombre vacío o solo espacios (%p)', async (nombre) => {
        expect(Object.keys(await errores({ ...registro, nombre }))).toEqual(['nombre']);
    });

    it('acepta 100 caracteres y rechaza 101', async () => {
        await expect(errores({ ...registro, nombre: 'a'.repeat(100) })).resolves.toEqual({});
        expect(Object.keys(await errores({ ...registro, nombre: 'a'.repeat(101) }))).toEqual(['nombre']);
    });
});

describe('Registro: email', () => {
    it('normaliza el email a minúsculas y sin espacios', () => {
        expect(plainToInstance(RegistrarUsuarioDto, { ...registro, email: '  Pedro@EvoBox.COM ' }).email).toBe('pedro@evobox.com');
    });

    it('rechaza emails de más de 100 caracteres', async () => {
        const largo = `${'a'.repeat(95)}@b.com`;
        expect(Object.keys(await errores({ ...registro, email: largo }))).toContain('email');
    });
});

describe('Registro: password', () => {
    it('no le hace trim', () => {
        expect(plainToInstance(RegistrarUsuarioDto, { ...registro, password: '  secreta123  ' }).password).toBe('  secreta123  ');
    });

    it('rechaza una contraseña solo de espacios con mensaje en español', async () => {
        const e = await errores({ ...registro, password: ' '.repeat(10) });
        expect(e.password).toContain('La contraseña no puede estar compuesta solo por espacios');
    });

    it('acepta una contraseña con espacios internos', async () => {
        await expect(errores({ ...registro, password: 'mi clave segura' })).resolves.toEqual({});
    });

    it('acepta exactamente 72 bytes y rechaza 73', async () => {
        await expect(errores({ ...registro, password: 'a'.repeat(72) })).resolves.toEqual({});
        const e = await errores({ ...registro, password: 'a'.repeat(73) });
        expect(e.password?.[0]).toMatch(/72 bytes/);
    });

    it('cuenta bytes y no caracteres con multibyte (36 "ñ" = 72 bytes ok, 37 = 74 bytes rechaza)', async () => {
        const treintaYSeis = 'ñ'.repeat(36);
        expect(Buffer.byteLength(treintaYSeis)).toBe(72);
        await expect(errores({ ...registro, password: treintaYSeis })).resolves.toEqual({});

        const treintaYSiete = 'ñ'.repeat(37);
        expect(treintaYSiete.length).toBeLessThan(72);
        expect(Object.keys(await errores({ ...registro, password: treintaYSiete }))).toEqual(['password']);
    });

    it('cuenta emojis (4 bytes) como multibyte', async () => {
        expect(Object.keys(await errores({ ...registro, password: '😀'.repeat(19) }))).toEqual(['password']);
        await expect(errores({ ...registro, password: '😀'.repeat(18) })).resolves.toEqual({});
    });
});

describe('Login y vinculación: email', () => {
    it('login normaliza el email', () => {
        expect(plainToInstance(AutenticarUsuarioDto, { email: ' JUAN@Evobox.com ', password: 'x' }).email).toBe('juan@evobox.com');
    });

    it('vincular normaliza el email', () => {
        expect(plainToInstance(VincularBoxeadorDto, { email: ' JUAN@Evobox.com ' }).email).toBe('juan@evobox.com');
    });

    it('un email no string sigue siendo rechazado por la validación', async () => {
        const lista = await validate(plainToInstance(AutenticarUsuarioDto, { email: 123, password: 'x' }));
        expect(lista.map((e) => e.property)).toEqual(['email']);
    });
});
