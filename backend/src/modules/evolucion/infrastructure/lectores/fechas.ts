const UN_DIA_EN_MS = 24 * 60 * 60 * 1000;

// Las fechas del período llegan a las 00:00 UTC del día. Esto devuelve el último instante de ese día,
// para que "hasta" incluya todo lo registrado ese día.
export function finDelDia(fecha: Date): Date {
    return new Date(fecha.getTime() + UN_DIA_EN_MS - 1);
}

// 'YYYY-MM-DD' del día (UTC) al que pertenece la fecha.
export function claveDelDia(fecha: Date): string {
    return fecha.toISOString().slice(0, 10);
}
