import { Medida } from "../../../../shared/domain/value-objects";

import { CrearBoxeadorInput, CrearEntrenadorInput, ReconstruirBoxeadorInput, ReconstruirEntrenadorInput } from "../inputs";
import { Email } from "../value-objects";
import { Boxeador, Entrenador } from "../entities";

export class UsuariosFactory {
    static crearBoxeador(input: CrearBoxeadorInput): Boxeador {
        const email = Email.crear(input.email);
        return new Boxeador(
            null,
            input.nombre,
            email,
            input.passwordHash,
            null,
            null,
            null,
            input.sexo,
            null
        );
    }

    static crearEntrenador(input: CrearEntrenadorInput): Entrenador {
        const email = Email.crear(input.email);
        return new Entrenador(
            null,
            input.nombre,
            email,
            input.passwordHash
        );
    }

    static reconstruirBoxeador(input: ReconstruirBoxeadorInput): Boxeador {
        const email = Email.crear(input.email);
        const pesoInicial = input.pesoInicial !== null ? Medida.create(input.pesoInicial, 'pesoInicial') : null;
        const alturaInicial = input.alturaInicial !== null ? Medida.create(input.alturaInicial, 'alturaInicial') : null;
        return new Boxeador(
            input.id,
            input.nombre,
            email,
            input.passwordHash,
            input.entrenadorId,
            pesoInicial,
            alturaInicial,
            input.sexo,
            input.categoria
        );
    }

    static reconstruirEntrenador(input: ReconstruirEntrenadorInput): Entrenador {
        const email = Email.crear(input.email);
        return new Entrenador(
            input.id,
            input.nombre,
            email,
            input.passwordHash
        );
    }
}
