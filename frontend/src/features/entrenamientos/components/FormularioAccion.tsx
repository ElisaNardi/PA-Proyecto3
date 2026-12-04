import { useId, useState, type ReactNode } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { getApiErrorMessage } from '../../../core/api';
import { Button } from '../../../shared/ui';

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
  const cache = useQueryClient();
  const tituloId = useId();

  const guardado = useMutation({
    mutationFn: enviar,
    onSuccess: async () => {
      // El servidor recalcula los estados de rutina y entrenamiento.
      await Promise.all([
        cache.invalidateQueries({ queryKey: ['entrenamientos'] }),
        cache.invalidateQueries({ queryKey: ['evolucion'] }),
        cache.invalidateQueries({ queryKey: ['nutricion', 'objetivos'] }),
      ]);
      setAbierto(false);
      setMensaje('Cambios guardados.');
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
            setAbierto(true);
          }}
        >
          {titulo}
        </Button>
        {mensaje && <span role="status" className="mu">{mensaje}</span>}
      </div>
    );
  }

  return (
    <form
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
        {guardado.isError && (
          <p className="error-text" role="alert">{getApiErrorMessage(guardado.error)}</p>
        )}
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

// Un campo numérico vacío representa null. Un cero ingresado representa 0.
export function numeroOpcional(datos: FormData, nombre: string): number | null {
  const texto = String(datos.get(nombre) ?? '').trim();
  return texto === '' ? null : Number(texto);
}
