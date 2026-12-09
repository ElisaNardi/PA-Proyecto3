import { Card, Table, Cargando, Empty } from '../../../shared/ui';
import type { MedicionFisica } from '../types';
import { formatearFecha, formatearMedida } from '../utils/medicion.utils';

interface MedicionesHistorialProps {
  mediciones: MedicionFisica[] | undefined;
  isLoading: boolean;
  onSeleccionar?: (medicion: MedicionFisica) => void;
}

export function MedicionesHistorial({
  mediciones,
  isLoading,
  onSeleccionar,
}: MedicionesHistorialProps) {
  if (isLoading) return <Cargando />;

  if (!mediciones || mediciones.length === 0) {
    return (
      <Empty
        titulo="Sin mediciones"
        descripcion="Registra tu primera medición para comenzar a monitorear tu progreso."
      />
    );
  }

  const mediacionesOrdenadas = [...mediciones].sort(
    (a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime()
  );

  return (
    <Card>
      <div className="table-wrapper">
        <Table>
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Peso</th>
              <th>Altura</th>
              <th>Grasa</th>
              <th>Envergadura</th>
              <th>Categoría</th>
              {onSeleccionar && <th>Acciones</th>}
            </tr>
          </thead>
          <tbody>
            {mediacionesOrdenadas.map((medicion) => (
              <tr key={medicion.id}>
                <td>{formatearFecha(medicion.fecha)}</td>
                <td>{formatearMedida(medicion.peso, 'kg')}</td>
                <td>{formatearMedida(medicion.altura, 'cm')}</td>
                <td>{medicion.porcentajeGrasa ? formatearMedida(medicion.porcentajeGrasa, '%') : '—'}</td>
                <td>{medicion.envergadura ? formatearMedida(medicion.envergadura, 'cm') : '—'}</td>
                <td>{medicion.categoriaPeso}</td>
                {onSeleccionar && (
                  <td>
                    <button
                      type="button"
                      onClick={() => onSeleccionar(medicion)}
                      className="btn-action"
                    >
                      Ver detalles
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </Table>
      </div>
    </Card>
  );
}
