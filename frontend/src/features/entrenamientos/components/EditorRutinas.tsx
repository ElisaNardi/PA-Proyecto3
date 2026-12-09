import { useState } from 'react';

import { Button } from '../../../shared/ui';
import type { EjercicioDetalle } from '../types/entrenamiento.types';
import { LONGITUDES_ENTRENAMIENTO, MAXIMOS_ARREGLOS, RANGOS_EJERCICIO } from '../utils/limites-entrenamiento';

const { series, repeticiones, duracionSegundos, peso } = RANGOS_EJERCICIO;

interface Fila {
  clave: string;
  anterior?: EjercicioDetalle;
}

function CamposEjercicio({ prefijo, anterior }: {
  prefijo: string;
  anterior?: EjercicioDetalle;
}) {
  const [porTiempo, setPorTiempo] = useState(anterior?.duracionSegundos != null);

  return (
    <>
      <label className="field">Nombre
        <input name={`${prefijo}.nombre`} defaultValue={anterior?.nombre}
          required maxLength={LONGITUDES_ENTRENAMIENTO.nombreEjercicio} pattern=".*\S.*" />
      </label>
      <label className="field">Descripción
        <input name={`${prefijo}.descripcion`} defaultValue={anterior?.descripcion}
          required maxLength={LONGITUDES_ENTRENAMIENTO.descripcionEjercicio} pattern=".*\S.*" />
      </label>
      <label className="field">Series
        <input name={`${prefijo}.series`} type="number" min={series.min} max={series.max} step="1"
          defaultValue={anterior?.series ?? 1} required />
      </label>
      <label className="field">Cómo se mide
        <select
          name={`${prefijo}.modo`}
          value={porTiempo ? 'tiempo' : 'repeticiones'}
          onChange={event => setPorTiempo(event.target.value === 'tiempo')}
        >
          <option value="repeticiones">Por repeticiones</option>
          <option value="tiempo">Por tiempo</option>
        </select>
      </label>
      <label className="field">{porTiempo ? 'Segundos por serie' : 'Repeticiones por serie'}
        <input key={String(porTiempo)} name={`${prefijo}.cantidad`} type="number"
          min={porTiempo ? duracionSegundos.min : repeticiones.min}
          max={porTiempo ? duracionSegundos.max : repeticiones.max} step="1" required
          defaultValue={(porTiempo ? anterior?.duracionSegundos : anterior?.repeticiones) ?? ''} />
      </label>
      <label className="field">Peso planificado en kg (opcional)
        <input name={`${prefijo}.peso`} type="number" min={peso.min} max={peso.max}
          step="0.01" defaultValue={anterior?.peso ?? ''} />
      </label>
    </>
  );
}

export function EditorRutina({ grupo, iniciales = [] }: {
  grupo: string;
  iniciales?: EjercicioDetalle[];
}) {
  // Las filas nuevas necesitan una clave local hasta que PostgreSQL les asigne un ID.
  const [filas, setFilas] = useState<Fila[]>(() => iniciales.length
    ? iniciales.map(e => ({ clave: String(e.idEjercicio), anterior: e }))
    : [{ clave: crypto.randomUUID() }]);

  return (
    <div>
      {filas.map((fila, indice) => {
        const prefijo = `${grupo}.${fila.clave}`;
        return (
          <fieldset key={fila.clave}>
            <legend>Ejercicio {indice + 1}</legend>
            <input type="hidden" name={`${grupo}.filas`} value={prefijo} />
            {fila.anterior && (
              <input type="hidden" name={`${prefijo}.id`} value={fila.anterior.idEjercicio} />
            )}
            <CamposEjercicio prefijo={prefijo} anterior={fila.anterior} />
            <Button variant="subtle" size="sm" disabled={filas.length === 1}
              onClick={() => setFilas(actuales => actuales.filter(f => f.clave !== fila.clave))}>
              Quitar ejercicio
            </Button>
          </fieldset>
        );
      })}
      <Button variant="secondary" size="sm" disabled={filas.length >= MAXIMOS_ARREGLOS.ejerciciosPorRutina}
        onClick={() => setFilas(actuales => [...actuales, { clave: crypto.randomUUID() }])}>
        Agregar ejercicio
      </Button>
    </div>
  );
}

// En la asignación inicial el entrenador puede armar varias rutinas de una vez.
export function EditorVariasRutinas() {
  const [grupos, setGrupos] = useState<string[]>(() => [crypto.randomUUID()]);

  return (
    <>
      {grupos.map((grupo, indice) => (
        <fieldset key={grupo}>
          <legend>Rutina {indice + 1}</legend>
          <input type="hidden" name="grupos" value={grupo} />
          <EditorRutina grupo={grupo} />
          <Button variant="subtle" size="sm" disabled={grupos.length === 1}
            onClick={() => setGrupos(actuales => actuales.filter(g => g !== grupo))}>
            Quitar rutina
          </Button>
        </fieldset>
      ))}
      <Button variant="secondary" disabled={grupos.length >= MAXIMOS_ARREGLOS.rutinas}
        onClick={() => setGrupos(actuales => [...actuales, crypto.randomUUID()])}>
        Agregar otra rutina
      </Button>
    </>
  );
}