import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';

import { TipoEntrenamiento } from '../../../core/types/enums';
import { Button, Card, Tag } from '../../../shared/ui';
import { etiquetaEnum, formatearFecha, hoyISO } from '../../../shared/utils';
import { LONGITUDES_ENTRENAMIENTO, MAXIMOS_ARREGLOS, RANGO_PESO_OBJETIVO } from '../utils/limites-entrenamiento';
import { fechaMaximaPlan, validarCantidades, validarEjercicios, validarFechasPlan, validarObjetivo } from '../utils/validaciones-entrenamiento';
import { usePerfilBoxeador } from '../../vinculos/hooks/usePerfilBoxeador';
import type { EntrenamientoDetalle } from '../types/entrenamiento.types';
import { ajustarPlan, asignarPlan, listarEntrenamientos, type Planificacion } from '../api/entrenamientos.api';
import { FormularioAccion } from './FormularioAccion';
import { exigirValido, numeroOpcional } from './FormularioAccion.utils';
import { EditorVariasRutinas } from './EditorRutinas';
import { leerEjercicios } from './EditorRutinas.utils';
import { useAvisoLesiones } from './PlanificacionForm.utils';

function CamposPlan({ inicial, proximaPelea }: {
  inicial?: EntrenamientoDetalle;
  proximaPelea?: string;
}) {
  const [tipo, setTipo] = useState(inicial?.tipoEntrenamiento ?? TipoEntrenamiento.RUTINARIO);
  const [pelea, setPelea] = useState(inicial?.fechaPelea ?? '');
  const [inicio, setInicio] = useState(inicial?.fechaInicio ?? '');
  const [fin, setFin] = useState(inicial?.fechaFin ?? '');
  const maxima = fechaMaximaPlan();
  const esPrePelea = tipo === TipoEntrenamiento.PRE_PELEA;
  // La pelea no puede ser anterior al fin (o al inicio si no hay fin) en pre-pelea.
  const minimaPelea = esPrePelea ? (fin || inicio || undefined) : undefined;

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
        <input name="inicio" type="date" required max={maxima} value={inicio}
          onChange={e => setInicio(e.target.value)} />
      </label>
      <label className="field">Fecha de fin (opcional)
        <input name="fin" type="date" min={inicio || undefined} max={maxima} value={fin}
          onChange={e => setFin(e.target.value)} />
      </label>
      <label className="field">
        {tipo === TipoEntrenamiento.PRE_PELEA ? 'Fecha de pelea (obligatoria)' : 'Fecha de pelea (opcional)'}
        <input name="pelea" type="date" value={pelea} onChange={e => setPelea(e.target.value)}
          min={minimaPelea} max={maxima} required={esPrePelea} />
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
            <input name={`objetivo.${id}.descripcion`} required maxLength={LONGITUDES_ENTRENAMIENTO.descripcionObjetivo} pattern=".*\S.*" />
          </label>
          <label className="field">Peso objetivo en kg (opcional)
            <input name={`objetivo.${id}.peso`} type="number" min={RANGO_PESO_OBJETIVO.min} max={RANGO_PESO_OBJETIVO.max} step="0.01" />
          </label>
          <Button size="sm" variant="subtle" onClick={() => setFilas(actuales => actuales.filter(f => f !== id))}>
            Quitar objetivo
          </Button>
        </fieldset>
      ))}
      <Button size="sm" variant="secondary" disabled={filas.length >= MAXIMOS_ARREGLOS.objetivos} onClick={() => {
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

    exigirValido(validarFechasPlan(plan));
    if (inicial) return ajustarPlan(inicial.idEntrenamiento, plan);

    const rutinas = datos.getAll('grupos').map(grupo => ({
      ejercicios: leerEjercicios(datos, String(grupo)).map(fila => fila.ejercicio),
    }));
    const objetivos = datos.getAll('objetivos').map(id => ({
      descripcion: String(datos.get(`objetivo.${id}.descripcion`) ?? '').trim(),
      pesoObjetivo: numeroOpcional(datos, `objetivo.${id}.peso`),
    }));
    exigirValido(validarCantidades(rutinas.length, objetivos.length));
    rutinas.forEach(r => exigirValido(validarEjercicios(r.ejercicios)));
    objetivos.forEach(o => exigirValido(validarObjetivo(o.descripcion, o.pesoObjetivo)));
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
