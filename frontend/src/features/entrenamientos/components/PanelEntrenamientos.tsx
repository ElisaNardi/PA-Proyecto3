import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';

import { getApiErrorMessage } from '../../../core/api';
import { Button, Card, Cargando, Empty } from '../../../shared/ui';
import { etiquetaEnum } from '../../../shared/utils';
import { listarEntrenamientos } from '../api/entrenamientos.api';
import { DetalleEntrenamiento } from './DetalleEntrenamiento';

interface Props {
  // Si se omite, el backend lista los entrenamientos del boxeador autenticado.
  boxeadorId?: number;
}

export function PanelEntrenamientos({ boxeadorId }: Props) {
  const [abierto, setAbierto] = useState<number | null>(null);

  const consulta = useQuery({
    queryKey: ['entrenamientos', 'lista', boxeadorId ?? 'propios'],
    queryFn: () => listarEntrenamientos(boxeadorId),
  });

  if (consulta.isPending) return <Cargando />;

  if (consulta.isError) {
    return (
      <Card>
        <p className="error-text" role="alert">
          {getApiErrorMessage(consulta.error)}
        </p>
        <Button variant="secondary" onClick={() => void consulta.refetch()}>
          Reintentar
        </Button>
      </Card>
    );
  }

  if (consulta.data.length === 0) {
    return (
      <Card>
        <Empty titulo="Todavía no hay entrenamientos asignados" />
      </Card>
    );
  }

  return (
    <section aria-label="Entrenamientos asignados">
      {consulta.data.map(entrenamiento => {
        const id = entrenamiento.idEntrenamiento;
        const estaAbierto = abierto === id;

        return (
          <div key={id}>
            <Card>
              <h3>{etiquetaEnum(entrenamiento.tipoEntrenamiento)}</h3>
              <p>
                {entrenamiento.fechaInicio} · {etiquetaEnum(entrenamiento.estado)}
              </p>
              <Button
                variant="secondary"
                size="sm"
                aria-expanded={estaAbierto}
                onClick={() => setAbierto(estaAbierto ? null : id)}
              >
                {estaAbierto ? 'Cerrar detalle' : 'Ver entrenamiento'}
              </Button>
            </Card>

            {estaAbierto && (
              <DetalleEntrenamiento idEntrenamiento={id} boxeadorId={boxeadorId} />
            )}
          </div>
        );
      })}
    </section>
  );
}