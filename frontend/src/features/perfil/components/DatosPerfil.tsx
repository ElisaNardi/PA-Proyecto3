import { Card } from '../../../shared/ui';

export interface DatoPerfil {
  etiqueta: string;
  valor: React.ReactNode;
}

/** Lista de datos (etiqueta a la izquierda, valor a la derecha), con el mismo estilo que el resumen del boxeador. */
export function DatosPerfil({ titulo, datos }: { titulo: string; datos: DatoPerfil[] }) {
  return (
    <Card>
      <h3 className="sec">{titulo}</h3>
      {datos.map(({ etiqueta, valor }) => (
        <div className="list-item" key={etiqueta} style={{ padding: '10px 0' }}>
          <span className="mu">{etiqueta}</span>
          <span style={{ overflowWrap: 'anywhere', textAlign: 'right' }}>{valor}</span>
        </div>
      ))}
    </Card>
  );
}
