import { useId, useState, type ReactNode } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { getApiErrorMessage } from '../../../core/api';
import { Button, ErrorFormulario, IconWarn } from '../../../shared/ui';
import type { AdvertenciaLesion } from '../api/entrenamientos.api';
import { extraerAdvertencias } from './FormularioAccion.utils';

interface Props {
  titulo: string;
  confirmar?: string;
  peligro?: boolean;
  aviso?: ReactNode;
  bloqueado?: boolean;
  children: ReactNode;
  enviar: (datos: FormData) => Promise<unknown>;
}

export function FormularioAccion({
  titulo, confirmar = 'Guardar', peligro = false,
  aviso, bloqueado = false, children, enviar,
}: Props) {
  const [abierto, setAbierto] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const [advertencias, setAdvertencias] = useState<AdvertenciaLesion[]>([]);
  const cache = useQueryClient();
  const tituloId = useId();

  const guardado = useMutation({
    mutationFn: enviar,
    onSuccess: async (respuesta) => {
      // El servidor recalcula los estados de rutina y entrenamiento.
      await Promise.all([
        cache.invalidateQueries({ queryKey: ['entrenamientos'] }),
        cache.invalidateQueries({ queryKey: ['evolucion'] }),
        cache.invalidateQueries({ queryKey: ['nutricion', 'objetivos'] }),
      ]);
      setAbierto(false);
      setMensaje('Cambios guardados.');
      // Mensajes del backend: una advertencia por zona con lesión activa.
      setAdvertencias(extraerAdvertencias(respuesta));
    },
  });

  if (!abierto) {
    return (
      <div className="actions">
        <Button
          variant={peligro ? 'danger' : 'secondary'}
          size="sm"
          onClick={() => {
            guardado.reset();
            setMensaje('');
            setAdvertencias([]);
            setAbierto(true);
          }}
        >
          {titulo}
        </Button>
        {mensaje && <span role="status" className="mu">{mensaje}</span>}
        {advertencias.length > 0 && (
          <div className="warn-box" role="status" style={{ flexBasis: '100%' }}>
            <IconWarn />
            <div>
              {advertencias.map(a => <p key={`${a.lesionId}-${a.zona}`}>{a.mensaje}</p>)}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <form
      noValidate
      aria-labelledby={tituloId}
      onSubmit={event => {
        event.preventDefault();
        if (!guardado.isPending && !bloqueado) {
          guardado.mutate(new FormData(event.currentTarget));
        }
      }}
    >
      <h4 id={tituloId}>{titulo}</h4>
      <fieldset disabled={guardado.isPending}>
        {children}
        {aviso}
        {/* Se monta cada vez que el envío falla (pending → error): hace scroll hasta el mensaje aunque sea el mismo. */}
        <ErrorFormulario mensaje={guardado.isError ? getApiErrorMessage(guardado.error) : null} />
        <div className="actions">
          <Button type="submit" variant={peligro ? 'danger' : 'primary'} disabled={bloqueado}>
            {guardado.isPending ? 'Guardando…' : confirmar}
          </Button>
          <Button variant="subtle" onClick={() => setAbierto(false)}>Cancelar</Button>
        </div>
      </fieldset>
    </form>
  );
}
