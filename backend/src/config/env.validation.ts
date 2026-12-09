import { esZonaHorariaValida, ZONA_HORARIA_POR_DEFECTO } from '../shared/domain/services/dia-calendario';

const JWT_SECRET_LARGO_MINIMO = 32;

function variableObligatoria(config: Record<string, unknown>, nombre: string): void {
    const valor = config[nombre];
    if (typeof valor !== 'string' || valor.trim().length === 0) {
        throw new Error(
            `Configuración inválida: ${nombre} es obligatorio y no puede estar vacío. Definilo en el archivo .env.`
        );
    }
}

export function validateEnv(config: Record<string, unknown>): Record<string, unknown> {
    const secret = config.JWT_SECRET;

    if (typeof secret !== 'string' || secret.trim().length === 0) {
        throw new Error(
            'Configuración inválida: JWT_SECRET es obligatorio y no puede estar vacío. Definilo en el archivo .env.'
        );
    }
    if (secret.length < JWT_SECRET_LARGO_MINIMO) {
        throw new Error(
            `Configuración inválida: JWT_SECRET debe tener al menos ${JWT_SECRET_LARGO_MINIMO} caracteres (tiene ${secret.length}).`
        );
    }

    // Credenciales de la base: sin valores por defecto.
    variableObligatoria(config, 'DB_USERNAME');
    variableObligatoria(config, 'DB_PASSWORD');

    // APP_TIMEZONE es opcional: si falta o está vacía se usa la zona por defecto.
    const zona = typeof config.APP_TIMEZONE === 'string' && config.APP_TIMEZONE.trim() !== ''
        ? config.APP_TIMEZONE.trim()
        : ZONA_HORARIA_POR_DEFECTO;
    if (!esZonaHorariaValida(zona)) {
        throw new Error(
            `Configuración inválida: APP_TIMEZONE "${zona}" no es una zona horaria IANA válida (ej.: America/Argentina/Buenos_Aires).`
        );
    }
    return { ...config, APP_TIMEZONE: zona };
}
