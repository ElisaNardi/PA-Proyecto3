import { EmailInvalidoException } from "../exceptions";

export class Email {
    private constructor(
        private readonly direccion: string
    ) {}

    /** Única definición de "email normalizado": sin espacios en los extremos y en minúsculas. */
    public static normalizar(direccion: string): string {
        return direccion.trim().toLowerCase();
    }

    public static crear(direccion: string): Email {
        const normalizada = Email.normalizar(direccion);
        this.validar(normalizada);
        return new Email(normalizada);
    }

    private static validar(direccion: string): void {
        const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        if (!emailRegex.test(direccion)) {
            throw new EmailInvalidoException();
        }
    }

    public getDireccion(): string {
        return this.direccion;
    }
}
