const JWT_SECRET_LARGO_MINIMO = 32;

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
    return config;
}
