import { AUTH_THROTTLE_LIMIT_POR_DEFECTO } from '../modules/auth/infrastructure/throttling/auth-throttler.config';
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

    // Validar la configuración SSL cuando se encuentre definida.
    const ssl = config.DB_SSL;
    if (
        ssl !== undefined &&
        ssl !== 'true' &&
        ssl !== 'false'
    ) {
        throw new Error(
            'Configuración inválida: DB_SSL debe ser true o false.'
        );
    }
    // Si la conexión utiliza SSL, el certificado es obligatorio.
    if (ssl === 'true') {
        variableObligatoria(config, 'DB_SSL_CA');
    }

    // APP_TIMEZONE es opcional: si falta o está vacía se usa la zona por defecto.
    const zona = typeof config.APP_TIMEZONE === 'string' && config.APP_TIMEZONE.trim() !== ''
        ? config.APP_TIMEZONE.trim()
        : ZONA_HORARIA_POR_DEFECTO;
    if (!esZonaHorariaValida(zona)) {
        throw new Error(
            `Configuración inválida: APP_TIMEZONE "${zona}" no es una zona horaria IANA válida (ej.: America/Argentina/Buenos_Aires).`
        );
    }

    // AUTH_THROTTLE_LIMIT es opcional: solicitudes por minuto y por IP en /auth (por defecto 10). Entero positivo.
    const limiteCrudo = config.AUTH_THROTTLE_LIMIT;
    const limite = limiteCrudo === undefined || (typeof limiteCrudo === 'string' && limiteCrudo.trim() === '')
        ? AUTH_THROTTLE_LIMIT_POR_DEFECTO
        : Number(limiteCrudo);
    if (!Number.isInteger(limite) || limite < 1) {
        throw new Error(
            `Configuración inválida: AUTH_THROTTLE_LIMIT "${String(limiteCrudo)}" debe ser un entero mayor o igual a 1.`
        );
    }
    return { ...config, APP_TIMEZONE: zona, AUTH_THROTTLE_LIMIT: limite };
}
