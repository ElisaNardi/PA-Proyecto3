import { Button } from '../../../shared/ui';
import { etiquetaEnum } from '../../../shared/utils';
import { useLesionesActivas } from '../../lesiones/hooks/useLesiones';

// Se comparte entre la asignación y todos los ajustes del entrenador.
export function useAvisoLesiones(boxeadorId: number) {
  const consulta = useLesionesActivas(boxeadorId);
  let aviso = null;

  if (consulta.isError) {
    aviso = (
      <div className="warn-box" role="alert">
        No se pudieron verificar las lesiones activas.
        <Button variant="subtle" onClick={() => void consulta.refetch()}>Reintentar</Button>
      </div>
    );
  } else if (consulta.isPending) {
    aviso = <p role="status">Consultando lesiones activas…</p>;
  } else if (consulta.data.length > 0) {
    aviso = (
      <div className="warn-box" role="status">
        <div>
          <b>Lesiones activas</b>
          <ul>{consulta.data.map(l => (
            <li key={l.idLesion}>{l.zona} · {etiquetaEnum(l.gravedad)}</li>
          ))}</ul>
          Podés confirmar la planificación teniendo en cuenta estas lesiones.
        </div>
      </div>
    );
  }

  return { aviso, bloqueado: consulta.isPending || consulta.isError };
}
