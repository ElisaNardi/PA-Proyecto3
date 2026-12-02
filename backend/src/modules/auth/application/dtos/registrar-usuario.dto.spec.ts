import { plainToInstance } from "class-transformer";
import { validate } from "class-validator";

import { Rol } from "../../../../shared/domain/enums";

import { Sexo } from "../../../usuarios/domain/enums";

import { RegistrarUsuarioDto } from "./registrar-usuario.dto";

const valido = {
    nombre: 'Juan',
    email: 'juan@evobox.com',
    password: 'secreta123',
    rol: Rol.BOXEADOR,
    sexo: Sexo.MASCULINO
};

const propiedadesConError = async (plano: object): Promise<string[]> => {
    const errores = await validate(plainToInstance(RegistrarUsuarioDto, plano));
    return errores.map((e) => e.property);
};

describe('RegistrarUsuarioDto', () => {
    it('acepta un boxeador con sexo', async () => {
        await expect(propiedadesConError(valido)).resolves.toEqual([]);
    });

    it('acepta un entrenador sin sexo', async () => {
        const { sexo: _sexo, ...sinSexo } = valido;

        await expect(propiedadesConError({ ...sinSexo, rol: Rol.ENTRENADOR })).resolves.toEqual([]);
    });

    it('exige sexo si el rol es BOXEADOR', async () => {
        const { sexo: _sexo, ...sinSexo } = valido;

        await expect(propiedadesConError(sinSexo)).resolves.toEqual(['sexo']);
    });

    it('rechaza un sexo fuera del enum para un BOXEADOR', async () => {
        await expect(propiedadesConError({ ...valido, sexo: 'OTRO' })).resolves.toEqual(['sexo']);
    });

    it.each([
        ['7 caracteres', '1234567', ['password']],
        ['8 caracteres', '12345678', []]
    ])('password con %s', async (_, password, esperado) => {
        await expect(propiedadesConError({ ...valido, password })).resolves.toEqual(esperado);
    });

    it('rechaza una password que no es string', async () => {
        await expect(propiedadesConError({ ...valido, password: 12345678 })).resolves.toEqual(['password']);
    });

    it.each(['juan', 'juan@', 'juan@evobox', ''])('rechaza el email inválido %p', async (email) => {
        await expect(propiedadesConError({ ...valido, email })).resolves.toEqual(['email']);
    });

    it('rechaza un rol fuera del enum', async () => {
        await expect(propiedadesConError({ ...valido, rol: 'ADMIN' })).resolves.toContain('rol');
    });

    it('rechaza un nombre vacío', async () => {
        await expect(propiedadesConError({ ...valido, nombre: '' })).resolves.toEqual(['nombre']);
    });

    it('reporta todos los campos faltantes', async () => {
        await expect(propiedadesConError({})).resolves.toEqual(expect.arrayContaining(['nombre', 'email', 'password', 'rol']));
    });
});
