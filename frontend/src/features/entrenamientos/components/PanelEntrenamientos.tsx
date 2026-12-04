import { useId, useState } from 'react';
import { useQuery } from '@tanstack/react-query';

import { getApiErrorMessage } from '../../../core/api';
import { Button, Card, Cargando, Empty, Field, Tag } from '../../../shared/ui';
import { etiquetaEnum, formatearFecha } from '../../../shared/utils';
import { listarEntrenamientos } from '../api/entrenamientos.api';
import type { EstadoEntrenamiento } from '../types/entrenamiento.types';
import { DetalleEntrenamiento } from './DetalleEntrenamiento';

interface Props {
  // Si se omite, el backend lista los entrenamientos del boxeador autenticado.
  boxeadorId?: number;
}

export function PanelEntrenamientos({ boxeadorId }: Props) {
  const [abierto, setAbierto] = useState<number | null>(null);
  const [estado, setEstado] = useState<EstadoEntrenamiento | ''>('');
  const filtroId = useId();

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

  const historial = estado ? consulta.data.filter(plan => plan.estado === estado) : consulta.data;

  return (
    <section aria-label="Historial de entrenamientos">
      <Card>
        <h2>Historial de entrenamientos</h2>
        <Field label="Filtrar por estado" htmlFor={filtroId}>
          <select id={filtroId} value={estado} onChange={event => {
            setEstado(event.target.value as EstadoEntrenamiento | '');
            setAbierto(null);
          }}>
            <option value="">Todos</option>
            <option value="PENDIENTE">Pendientes</option>
            <option value="REALIZADO">Realizados</option>
          </select>
        </Field>
      </Card>
      {historial.length === 0 && <Empty titulo="No hay entrenamientos con ese estado" />}
      {historial.map(entrenamiento => {
        const id = entrenamiento.idEntrenamiento;
        const estaAbierto = abierto === id;

        return (
          <div key={id}>
            <Card>
              <div className="card-head">
                <div>
                  <h3>{etiquetaEnum(entrenamiento.tipoEntrenamiento)}</h3>
                  <p className="mu">
                    {formatearFecha(entrenamiento.fechaInicio)}
                    {entrenamiento.fechaFin && ` al ${formatearFecha(entrenamiento.fechaFin)}`}
                  </p>
                  {entrenamiento.fechaPelea && (
                    <p className="mu">Pelea: {formatearFecha(entrenamiento.fechaPelea)}</p>
                  )}
                </div>
                <Tag tono={entrenamiento.estado === 'REALIZADO' ? 'ok' : 'aviso'}>
                  {etiquetaEnum(entrenamiento.estado)}
                </Tag>
              </div>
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
