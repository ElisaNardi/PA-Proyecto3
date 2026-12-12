import { useQuery } from '@tanstack/react-query';

import { obtenerPerfilUsuario } from '../api/vinculos.api';

export function usePerfilUsuario() {
  return useQuery({
    queryKey: ['usuarios', 'perfil'],
    queryFn: obtenerPerfilUsuario,
  });
}
