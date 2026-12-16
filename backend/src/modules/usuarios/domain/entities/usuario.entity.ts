import { Rol } from "../../../../shared/domain/enums";

import { NombreVacioException } from "../exceptions";
import { Email } from "../value-objects";

export class Usuario {
    constructor(
        private readonly id: number | null,
        private nombre: string,
        private email: Email,
        private passwordHash: string,
        private readonly rol: Rol
    ) {}

    public getId(): number | null {
        return this.id;
    }

    public getNombre(): string {
        return this.nombre;
    }

    public getEmail(): string {
        return this.email.getDireccion();
    }

    public getPasswordHash(): string {
        return this.passwordHash;
    }

    public getRol(): Rol {
        return this.rol;
    }

    public actualizarDatos(datos: { nombre?: string; email?: string }): void {
        if (datos.nombre !== undefined) {
            if (!datos.nombre.trim()) throw new NombreVacioException();
            this.nombre = datos.nombre.trim();
        }
        if (datos.email !== undefined) {
            this.email = Email.crear(datos.email);
        }
    }
}
