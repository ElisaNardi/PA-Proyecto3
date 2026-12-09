import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { listarEntrenamientos, obtenerEntrenamiento } from '../../entrenamientos/api/entrenamientos.api';
import type { Objetivo } from '../../entrenamientos/types/entrenamiento.types';

import {
  calcularReferencia,
  obtenerResumenNutricional,
  registrarConsumo,
  resolverReferencia,
  type CalcularReferenciaRequest,
  type RegistrarConsumoRequest,
  type ResolverReferenciaRequest,
} from '../api/nutricion.api';

const claveResumen = (idBoxeador: number, fecha?: string) =>
  ['nutricion', 'resumen', idBoxeador, fecha ?? 'hoy'] as const;

export interface ObjetivoDisponible extends Objetivo {
  entrenamientoId: number;
}

export function useObjetivosBoxeador(idBoxeador?: number, habilitado = true) {
  return useQuery({
    queryKey: ['nutricion', 'objetivos', idBoxeador ?? 'propio'],
    enabled: habilitado,
    queryFn: async () => {
      const entrenamientos = await listarEntrenamientos(idBoxeador);
      const detalles = await Promise.all(entrenamientos.map((entrenamiento) =>
        obtenerEntrenamiento(entrenamiento.idEntrenamiento)));
      return detalles.flatMap((detalle) =>
        detalle.objetivos.map((objetivo) => ({
          ...objetivo,
          entrenamientoId: detalle.idEntrenamiento,
        }))); 
    },
  });
}

export function useResumenNutricional(idBoxeador: number, fecha?: string) {
  return useQuery({
    queryKey: claveResumen(idBoxeador, fecha),
    queryFn: () => obtenerResumenNutricional(idBoxeador, fecha),
    enabled: Number.isInteger(idBoxeador) && idBoxeador > 0,
  });
}

export function useCalcularReferencia(idBoxeador: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (datos: CalcularReferenciaRequest) => calcularReferencia(idBoxeador, datos),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['nutricion', 'resumen', idBoxeador] }),
  });
}

export function useRegistrarConsumo(idBoxeador: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (datos: RegistrarConsumoRequest) => registrarConsumo(idBoxeador, datos),
    onSuccess: () => Promise.all([
      queryClient.invalidateQueries({ queryKey: ['nutricion', 'resumen', idBoxeador] }),
      queryClient.invalidateQueries({ queryKey: ['evolucion', idBoxeador] }),
    ]),
  });
}

export function useResolverReferencia(idBoxeador: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ idReferencia, datos }: { idReferencia: number; datos: ResolverReferenciaRequest }) =>
      resolverReferencia(idReferencia, datos),
    onSuccess: () => Promise.all([
      queryClient.invalidateQueries({ queryKey: ['nutricion', 'resumen', idBoxeador] }),
      queryClient.invalidateQueries({ queryKey: ['evolucion', idBoxeador] }),
    ]),
  });
}
