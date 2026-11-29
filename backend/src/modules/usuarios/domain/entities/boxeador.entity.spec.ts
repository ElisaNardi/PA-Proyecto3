import { Rol } from "../../../../shared/domain/enums";

import { UsuariosFactory } from "../factories";
import { Sexo } from "../enums";

import { Boxeador } from "./boxeador.entity";

const crearBoxeador = (pesoInicial: number | null, alturaInicial: number | null): Boxeador => UsuariosFactory.reconstruirBoxeador({
    id: 7,
    nombre: 'Juan',
    email: 'juan@evobox.com',
    passwordHash: 'hash',
    entrenadorId: null,
    pesoInicial,
    alturaInicial,
    sexo: Sexo.MASCULINO,
    categoria: null
});

describe('Boxeador', () => {
    it('tiene rol BOXEADOR', () => {
        expect(crearBoxeador(null, null).getRol()).toBe(Rol.BOXEADOR);
    });

    describe('vincularA', () => {
        it('asigna el entrenador a un boxeador sin vínculo', () => {
            const boxeador = crearBoxeador(null, null);

            boxeador.vincularA(3);

            expect(boxeador.getEntrenadorId()).toBe(3);
        });

        it('reemplaza el entrenador si se vuelve a vincular (la regla de 409 vive en el use case)', () => {
            const boxeador = crearBoxeador(null, null);
            boxeador.vincularA(3);

            boxeador.vincularA(4);

            expect(boxeador.getEntrenadorId()).toBe(4);
        });
    });

    describe('medidas iniciales', () => {
        it('devuelve peso y altura como número cuando existen', () => {
            const boxeador = crearBoxeador(72.5, 178);

            expect(boxeador.getPesoInicial()).toBe(72.5);
            expect(boxeador.getAlturaInicial()).toBe(178);
        });

        it('devuelve null cuando no hay peso ni altura', () => {
            const boxeador = crearBoxeador(null, null);

            expect(boxeador.getPesoInicial()).toBeNull();
            expect(boxeador.getAlturaInicial()).toBeNull();
        });
    });

    it('expone el sexo y la categoría', () => {
        const boxeador = crearBoxeador(null, null);

        expect(boxeador.getSexo()).toBe(Sexo.MASCULINO);
        expect(boxeador.getCategoria()).toBeNull();
    });
});
