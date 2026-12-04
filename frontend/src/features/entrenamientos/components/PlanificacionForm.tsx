import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';

import { TipoEntrenamiento } from '../../../core/types/enums';
import { Button, Card, Tag } from '../../../shared/ui';
import { etiquetaEnum, formatearFecha, hoyISO } from '../../../shared/utils';
import { useLesionesActivas } from '../../lesiones/hooks/useLesiones';
import { usePerfilBoxeador } from '../../vinculos/hooks/usePerfilBoxeador';
import type { EntrenamientoDetalle } from '../types/entrenamiento.types';
import { ajustarPlan, asignarPlan, listarEntrenamientos, type Planificacion } from '../api/entrenamientos.api';
import { FormularioAccion, numeroOpcional } from './FormularioAccion';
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

function CamposPlan({ inicial, proximaPelea }: {
  inicial?: EntrenamientoDetalle;
  proximaPelea?: string;
}) {
  const [tipo, setTipo] = useState(inicial?.tipoEntrenamiento ?? TipoEntrenamiento.RUTINARIO);
  const [pelea, setPelea] = useState(inicial?.fechaPelea ?? '');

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
        <input name="pelea" type="date" value={pelea} onChange={e => setPelea(e.target.value)}
          required={tipo === TipoEntrenamiento.PRE_PELEA} />
      </label>
      {!inicial && proximaPelea && tipo !== TipoEntrenamiento.RUTINARIO && (
        <div className="actions">
          <Button size="sm" variant="secondary" onClick={() => setPelea(proximaPelea)}>
            Usar fecha de pelea planificada
          </Button>
        </div>
      )}
    </>
  );
}

function CamposObjetivos() {
  const [filas, setFilas] = useState<string[]>([]);

  return (
    <fieldset>
      <legend>Objetivos (opcional)</legend>
      {filas.map((id, indice) => (
        <fieldset key={id}>
          <legend>Objetivo {indice + 1}</legend>
          <input type="hidden" name="objetivos" value={id} />
          <label className="field">Descripción de la meta
            <input name={`objetivo.${id}.descripcion`} required maxLength={255} pattern=".*\S.*" />
          </label>
          <label className="field">Peso objetivo en kg (opcional)
            <input name={`objetivo.${id}.peso`} type="number" min="0.01" max="999.99" step="0.01" />
          </label>
          <Button size="sm" variant="subtle" onClick={() => setFilas(actuales => actuales.filter(f => f !== id))}>
            Quitar objetivo
          </Button>
        </fieldset>
      ))}
      <Button size="sm" variant="secondary" onClick={() => {
        const id = crypto.randomUUID();
        setFilas(actuales => [...actuales, id]);
      }}>
        Agregar objetivo
      </Button>
    </fieldset>
  );
}

export function PlanificacionForm({ boxeadorId, inicial }: {
  boxeadorId: number;
  inicial?: EntrenamientoDetalle;
}) {
  const advertencia = useAvisoLesiones(boxeadorId);
  const perfil = usePerfilBoxeador(boxeadorId);
  const historial = useQuery({
    queryKey: ['entrenamientos', 'lista', boxeadorId],
    queryFn: () => listarEntrenamientos(boxeadorId),
  });
  const fechas = (historial.data ?? []).flatMap(plan => plan.fechaPelea ? [plan.fechaPelea] : []).sort();
  const proximaPelea = fechas.find(fecha => fecha >= hoyISO());
  const ultimaPelea = fechas[fechas.length - 1];
  const categoria = perfil.data?.categoria;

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
    const objetivos = datos.getAll('objetivos').map(id => ({
      descripcion: String(datos.get(`objetivo.${id}.descripcion`) ?? '').trim(),
      pesoObjetivo: numeroOpcional(datos, `objetivo.${id}.peso`),
    }));
    return asignarPlan(boxeadorId, plan, rutinas, objetivos);
  }

  return (
    <Card>
      <FormularioAccion
        titulo={inicial ? 'Ajustar planificación' : 'Asignar entrenamiento'}
        confirmar={inicial ? 'Confirmar ajuste' : 'Confirmar asignación'}
        enviar={enviar}
        {...advertencia}
      >
        <div className="actions">
          <Tag>Categoría: {categoria ? etiquetaEnum(categoria) : perfil.isPending ? 'Cargando…' : perfil.isError ? 'No disponible' : 'Sin registrar'}</Tag>
          {proximaPelea ? <Tag>Próxima pelea: {formatearFecha(proximaPelea)}</Tag>
            : ultimaPelea && <Tag>Última pelea planificada: {formatearFecha(ultimaPelea)}</Tag>}
        </div>
        <CamposPlan inicial={inicial} proximaPelea={proximaPelea} />
        {!inicial && (
          <>
            <EditorVariasRutinas />
            <CamposObjetivos />
          </>
        )}
      </FormularioAccion>
    </Card>
  );
}
