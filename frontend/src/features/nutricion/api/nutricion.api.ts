import { api } from '../../../core/api/api';

export type EstadoProgreso = 'POR_DEBAJO' | 'EN_RANGO' | 'EXCEDIDO';

export interface ProgresoNutriente {
  consumido: number;
  objetivo: number;
  porcentaje: number;
  estado: EstadoProgreso;
}

export interface ReferenciaNutricional {
  idReferenciaNutricional: number;
  caloriasDiarias: number;
  proteinas: number;
  carbohidratos: number;
  grasas: number;
  fechaPesaje: string;
}

export interface EntradaConsumo {
  idRegistroConsumo: number;
  fecha: string;
  caloriasConsumidas: number;
  proteinasConsumidas: number;
  carbohidratosConsumidos: number;
  grasasConsumidas: number;
}

export interface ResumenNutricional {
  fecha: string;
  entradas: EntradaConsumo[];
  consumoDiario: {
    caloriasConsumidas: number;
    proteinasConsumidas: number;
    carbohidratosConsumidos: number;
    grasasConsumidas: number;
  };
  referenciaVigente: ReferenciaNutricional | null;
  referenciaPendiente: ReferenciaNutricional | null;
  progreso: {
    calorias: ProgresoNutriente;
    proteinas: ProgresoNutriente;
    carbohidratos: ProgresoNutriente;
    grasas: ProgresoNutriente;
  } | null;
}

export interface CalcularReferenciaRequest {
  objetivoId: number;
  fechaPesaje: string;
}

export interface ReferenciaCalculada {
  idReferenciaNutricional: number;
  caloriasDiarias: number;
  caloriasSemanales: number;
  proteinas: number;
  carbohidratos: number;
  grasas: number;
  fechaPesaje: string;
  aprobada: boolean;
}

export interface RegistrarConsumoRequest {
  fecha: string;
  caloriasConsumidas: number;
  proteinasConsumidas: number;
  carbohidratosConsumidos: number;
  grasasConsumidas: number;
}

export type AccionReferencia = 'APROBAR' | 'AJUSTAR';

export interface ResolverReferenciaRequest {
  accion: AccionReferencia;
  caloriasDiarias?: number;
  proteinas?: number;
  carbohidratos?: number;
  grasas?: number;
}

export async function obtenerResumenNutricional(idBoxeador: number, fecha?: string) {
  const { data } = await api.get<ResumenNutricional>(`/boxeadores/${idBoxeador}/nutricion`, {
    params: fecha ? { fecha } : undefined,
  });
  return data;
}

export async function calcularReferencia(idBoxeador: number, datos: CalcularReferenciaRequest) {
  const { data } = await api.post<ReferenciaCalculada>(
    `/boxeadores/${idBoxeador}/referencias-nutricionales`,
    datos,
  );
  return data;
}

export async function registrarConsumo(idBoxeador: number, datos: RegistrarConsumoRequest) {
  const { data } = await api.post(`/boxeadores/${idBoxeador}/registros-consumo`, datos);
  return data;
}

export async function resolverReferencia(idReferencia: number, datos: ResolverReferenciaRequest) {
  const { data } = await api.patch<ReferenciaCalculada>(
    `/referencias-nutricionales/${idReferencia}`,
    datos,
  );
  return data;
}
