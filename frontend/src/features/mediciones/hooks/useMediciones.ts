import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { medicionesApi } from '../api/mediciones.api';
import type { MedicionFisica, CrearMedicionDTO, ActualizarMedicionDTO } from '../types';
import { getApiErrorMessage } from '../../../core/api/errores';

const MEDICIONES_QUERY_KEY = ['mediciones'];

/**
 * Hook para obtener todas las mediciones del boxeador
 */
export function useMediciones() {
  return useQuery({
    queryKey: MEDICIONES_QUERY_KEY,
    queryFn: medicionesApi.obtenerMediciones,
    staleTime: 1000 * 60 * 5, // 5 minutos
  });
}

/**
 * Hook para obtener una medición específica por ID
 */
export function useMedicion(id: number | null) {
  return useQuery({
    queryKey: ['medicion', id],
    queryFn: () => medicionesApi.obtenerMedicion(id!),
    enabled: id !== null,
  });
}

/**
 * Hook para obtener las últimas N mediciones (para gráficos)
 */
export function useUltimasMediciones(cantidad: number = 10) {
  return useQuery({
    queryKey: ['mediciones', 'ultimas', cantidad],
    queryFn: () => medicionesApi.obtenerUltimasMediciones(cantidad),
    staleTime: 1000 * 60 * 5, // 5 minutos
  });
}

/**
 * Hook para crear una nueva medición
 */
export function useCrearMedicion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (medicion: CrearMedicionDTO) => medicionesApi.crearMedicion(medicion),
    onSuccess: (nuevaMedicion) => {
      // Invalidar queries para que se refresque la lista
      queryClient.invalidateQueries({ queryKey: MEDICIONES_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ['mediciones', 'ultimas'] });
      queryClient.invalidateQueries({ queryKey: ['evolucion'] });
      queryClient.invalidateQueries({ queryKey: ['vinculos', 'perfil'] });
      
      // Opcionalmente, agregar a cache manualmente
      queryClient.setQueryData(MEDICIONES_QUERY_KEY, (old: MedicionFisica[] | undefined) => {
        return old ? [nuevaMedicion, ...old] : [nuevaMedicion];
      });
    },
    onError: (error) => {
      const mensaje = getApiErrorMessage(error);
      console.error('Error al crear medición:', mensaje);
    },
  });
}

/**
 * Hook para actualizar una medición
 */
export function useActualizarMedicion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (medicion: ActualizarMedicionDTO) => medicionesApi.actualizarMedicion(medicion),
    onSuccess: (medicionActualizada) => {
      // Invalidar queries
      queryClient.invalidateQueries({ queryKey: MEDICIONES_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ['medicion', medicionActualizada.id] });
      queryClient.invalidateQueries({ queryKey: ['mediciones', 'ultimas'] });
    },
    onError: (error) => {
      const mensaje = getApiErrorMessage(error);
      console.error('Error al actualizar medición:', mensaje);
    },
  });
}

/**
 * Hook para eliminar una medición
 */
export function useEliminarMedicion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => medicionesApi.eliminarMedicion(id),
    onSuccess: () => {
      // Invalidar queries para que se refresque
      queryClient.invalidateQueries({ queryKey: MEDICIONES_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ['mediciones', 'ultimas'] });
    },
    onError: (error) => {
      const mensaje = getApiErrorMessage(error);
      console.error('Error al eliminar medición:', mensaje);
    },
  });
}
