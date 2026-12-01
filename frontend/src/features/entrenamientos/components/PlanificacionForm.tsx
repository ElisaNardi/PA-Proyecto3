import { useState } from 'react';

import { TipoEntrenamiento } from '../../../core/types/enums';
import { Button, Card } from '../../../shared/ui';
import { etiquetaEnum } from '../../../shared/utils';
import { useLesionesActivas } from '../../lesiones/hooks/useLesiones';
import type { EntrenamientoDetalle } from '../types/entrenamiento.types';
import { ajustarPlan, asignarPlan, type Planificacion } from '../api/entrenamientos.api';
import { FormularioAccion } from './FormularioAccion';
import { EditorVariasRutinas, leerEjercicios } from './EditorRutinas';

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

function CamposPlan({ inicial }: { inicial?: EntrenamientoDetalle }) {
  const [tipo, setTipo] = useState(inicial?.tipoEntrenamiento ?? TipoEntrenamiento.RUTINARIO);

  return (
    <>
      <label className="field">Tipo de entrenamiento
        <select name="tipo" value={tipo}
          onChange={e => setTipo(e.target.value as TipoEntrenamiento)}>
          {Object.values(TipoEntrenamiento).map(t => (
            <option key={t} value={t}>{etiquetaEnum(t)}</option>
          ))}
        </select>
      </label>
      <label className="field">Fecha de inicio
        <input name="inicio" type="date" required defaultValue={inicial?.fechaInicio} />
      </label>
      <label className="field">Fecha de fin (opcional)
        <input name="fin" type="date" defaultValue={inicial?.fechaFin ?? ''} />
      </label>
      <label className="field">
        {tipo === TipoEntrenamiento.PRE_PELEA ? 'Fecha de pelea (obligatoria)' : 'Fecha de pelea (opcional)'}
        <input name="pelea" type="date" defaultValue={inicial?.fechaPelea ?? ''}
          required={tipo === TipoEntrenamiento.PRE_PELEA} />
      </label>
    </>
  );
}

export function PlanificacionForm({ boxeadorId, inicial }: {
  boxeadorId: number;
  inicial?: EntrenamientoDetalle;
}) {
  const advertencia = useAvisoLesiones(boxeadorId);

  async function enviar(datos: FormData) {
    const plan: Planificacion = {
      tipoEntrenamiento: datos.get('tipo') as TipoEntrenamiento,
      fechaInicio: String(datos.get('inicio')),
      fechaFin: String(datos.get('fin') ?? '') || null,
      fechaPelea: String(datos.get('pelea') ?? '') || null,
    };

    if (inicial) return ajustarPlan(inicial.idEntrenamiento, plan);

    const rutinas = datos.getAll('grupos').map(grupo => ({
      ejercicios: leerEjercicios(datos, String(grupo)).map(fila => fila.ejercicio),
    }));
    return asignarPlan(boxeadorId, plan, rutinas);
  }

  return (
    <Card>
      <FormularioAccion
        titulo={inicial ? 'Ajustar planificación' : 'Asignar entrenamiento'}
        confirmar={inicial ? 'Confirmar ajuste' : 'Confirmar asignación'}
        enviar={enviar}
        {...advertencia}
      >
        <CamposPlan inicial={inicial} />
        {!inicial && <EditorVariasRutinas />}
      </FormularioAccion>
    </Card>
  );
}