import type { MedicionFisica, DifferenciasMedicion } from '../types';

/**
 * Formatea una fecha a formato legible
 */
export function formatearFecha(fecha: Date | string): string {
  const date = typeof fecha === 'string' ? new Date(fecha) : fecha;
  return new Intl.DateTimeFormat('es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(date);
}

/**
 * Formatea una fecha a formato corto (dd/mm/yyyy)
 */
export function formatearFechaCorta(fecha: Date | string): string {
  const date = typeof fecha === 'string' ? new Date(fecha) : fecha;
  return new Intl.DateTimeFormat('es-ES', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

/**
 * Formatea una medida con su unidad
 */
export function formatearMedida(valor: number, unidad: string): string {
  if (!valor && valor !== 0) return '—';
  return `${valor.toFixed(1)} ${unidad}`;
}

/**
 * Calcula el Índice de Masa Corporal (IMC)
 * IMC = peso (kg) / (altura (m))^2
 */
export function calcularIMC(pesoKg: number, alturaM: number): number {
  if (alturaM <= 0) return 0;
  return pesoKg / (alturaM * alturaM);
}

/**
 * Calcula el IMC basado en peso en kg y altura en cm
 */
export function calcularIMCdesdeAlturaCm(pesoKg: number, alturaCm: number): number {
  const alturaM = alturaCm / 100;
  return calcularIMC(pesoKg, alturaM);
}

/**
 * Categoriza el IMC según estándares OMS
 */
export function categorizarIMC(imc: number): string {
  if (imc < 18.5) return 'Bajo peso';
  if (imc < 25) return 'Peso normal';
  if (imc < 30) return 'Sobrepeso';
  if (imc < 35) return 'Obesidad I';
  if (imc < 40) return 'Obesidad II';
  return 'Obesidad III';
}

/**
 * Calcula el promedio de una medida entre dos mediciones
 */
export function calcularPromedio(valor1: number, valor2: number): number {
  return (valor1 + valor2) / 2;
}

/**
 * Calcula la diferencia porcentual entre dos valores
 */
export function calcularCambioPorcentual(valorAnterior: number, valorActual: number): number {
  if (valorAnterior === 0) return 0;
  return ((valorActual - valorAnterior) / valorAnterior) * 100;
}

/**
 * Calcula cambios entre dos mediciones
 */
export function calcularDiferencias(
  actual: MedicionFisica,
  anterior: MedicionFisica
): DifferenciasMedicion {
  return {
    peso: actual.peso - anterior.peso,
    porcentajeGrasa:
      actual.porcentajeGrasa && anterior.porcentajeGrasa
        ? actual.porcentajeGrasa - anterior.porcentajeGrasa
        : null,
    perimetros:
      actual.perimetros && anterior.perimetros
        ? {
            brazo: actual.perimetros.brazo && anterior.perimetros.brazo
              ? actual.perimetros.brazo - anterior.perimetros.brazo
              : null,
            pecho: actual.perimetros.pecho && anterior.perimetros.pecho
              ? actual.perimetros.pecho - anterior.perimetros.pecho
              : null,
            cintura: actual.perimetros.cintura && anterior.perimetros.cintura
              ? actual.perimetros.cintura - anterior.perimetros.cintura
              : null,
            cadera: actual.perimetros.cadera && anterior.perimetros.cadera
              ? actual.perimetros.cadera - anterior.perimetros.cadera
              : null,
            muslo: actual.perimetros.muslo && anterior.perimetros.muslo
              ? actual.perimetros.muslo - anterior.perimetros.muslo
              : null,
            pantorrilla: actual.perimetros.pantorrilla && anterior.perimetros.pantorrilla
              ? actual.perimetros.pantorrilla - anterior.perimetros.pantorrilla
              : null,
          }
        : null,
  };
}

/**
 * Obtiene las últimas dos mediciones de un array
 */
export function obtenerUltimas(mediciones: MedicionFisica[], cantidad: number = 2): MedicionFisica[] {
  const ordenadas = [...mediciones].sort(
    (a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime()
  );
  return ordenadas.slice(0, cantidad);
}

/**
 * Calcula tendencia: 'mejorando', 'empeorando' o 'estable'
 * Para peso: menor es mejor
 * Para grasa: menor es mejor
 */
export function calcularTendencia(
  actual: number | null,
  anterior: number | null,
  esmenorMejor: boolean = true
): 'mejorando' | 'empeorando' | 'estable' {
  if (!actual || !anterior) return 'estable';

  const diferencia = actual - anterior;
  const umbral = 0.1; // Umbral de cambio significativo

  if (Math.abs(diferencia) < umbral) return 'estable';

  if (esmenorMejor) {
    return diferencia < 0 ? 'mejorando' : 'empeorando';
  } else {
    return diferencia > 0 ? 'mejorando' : 'empeorando';
  }
}

/**
 * Obtiene etiqueta descriptiva para tendencia
 */
export function obtenerEtiquetaTendencia(tendencia: 'mejorando' | 'empeorando' | 'estable'): string {
  const etiquetas = {
    mejorando: '📈 Mejorando',
    empeorando: '📉 Empeorando',
    estable: '➡️ Estable',
  };
  return etiquetas[tendencia];
}

/**
 * Genera estadísticas resumidas de un conjunto de mediciones
 */
export function generarEstadisticas(mediciones: MedicionFisica[]) {
  if (mediciones.length === 0) {
    return {
      pesoPromedio: 0,
      pesoMin: 0,
      pesoMax: 0,
      alturaPromedio: 0,
      grasaPromedio: 0,
      totalMediciones: 0,
      periodoEnDias: 0,
    };
  }

  const pesos = mediciones.map((m) => m.peso);
  const alturas = mediciones.map((m) => m.altura);
  const grasas = mediciones
    .map((m) => m.porcentajeGrasa)
    .filter((g) => g !== null && g !== undefined) as number[];

  const fechas = mediciones.map((m) => new Date(m.fecha));
  const fechaMasAntigua = new Date(Math.min(...fechas.map((f) => f.getTime())));
  const fechaMasReciente = new Date(Math.max(...fechas.map((f) => f.getTime())));
  const periodoEnDias = Math.floor(
    (fechaMasReciente.getTime() - fechaMasAntigua.getTime()) / (1000 * 60 * 60 * 24)
  );

  return {
    pesoPromedio: pesos.reduce((a, b) => a + b, 0) / pesos.length,
    pesoMin: Math.min(...pesos),
    pesoMax: Math.max(...pesos),
    alturaPromedio: alturas.reduce((a, b) => a + b, 0) / alturas.length,
    grasaPromedio: grasas.length > 0 ? grasas.reduce((a, b) => a + b, 0) / grasas.length : 0,
    totalMediciones: mediciones.length,
    periodoEnDias,
  };
}

/**
 * Verifica si dos mediciones son recientes (menos de 24 horas de diferencia)
 */
export function sonRecientes(fecha1: Date | string, fecha2: Date | string): boolean {
  const d1 = typeof fecha1 === 'string' ? new Date(fecha1) : fecha1;
  const d2 = typeof fecha2 === 'string' ? new Date(fecha2) : fecha2;
  const diferencia = Math.abs(d1.getTime() - d2.getTime());
  return diferencia < 1000 * 60 * 60 * 24; // 24 horas
}

/**
 * Formatea un cambio de peso para mostrar en UI
 */
export function formatearCambioPeso(cambio: number | null, anterior: number | null): string {
  if (!cambio || !anterior) return '—';
  const signo = cambio > 0 ? '+' : '';
  const porcentaje = ((cambio / anterior) * 100).toFixed(1);
  return `${signo}${cambio.toFixed(1)} kg (${signo}${porcentaje}%)`;
}
