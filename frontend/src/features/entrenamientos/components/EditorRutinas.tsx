import { useState } from 'react';

import { Button } from '../../../shared/ui';
import type { EjercicioNuevo } from '../api/entrenamientos.api';
import type { EjercicioDetalle } from '../types/entrenamiento.types';
import { numeroOpcional } from './FormularioAccion';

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
          required maxLength={100} pattern=".*\S.*" />
      </label>
      <label className="field">Descripción
        <input name={`${prefijo}.descripcion`} defaultValue={anterior?.descripcion}
          required maxLength={255} pattern=".*\S.*" />
      </label>
      <label className="field">Series
        <input name={`${prefijo}.series`} type="number" min="1" step="1"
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
          min="1" step="1" required
          defaultValue={(porTiempo ? anterior?.duracionSegundos : anterior?.repeticiones) ?? ''} />
      </label>
      <label className="field">Peso planificado en kg (opcional)
        <input name={`${prefijo}.peso`} type="number" min="0.01" max="999.99"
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
      <Button variant="secondary" size="sm"
        onClick={() => setFilas(actuales => [...actuales, { clave: crypto.randomUUID() }])}>
        Agregar ejercicio
      </Button>
    </div>
  );
}

// Reconstruye exactamente los campos aceptados por el DTO del backend.
export function leerEjercicios(datos: FormData, grupo: string) {
  return datos.getAll(`${grupo}.filas`).map(valor => {
    const p = String(valor);
    const tiempo = datos.get(`${p}.modo`) === 'tiempo';
    const cantidad = Number(datos.get(`${p}.cantidad`));
    const ejercicio: EjercicioNuevo = {
      nombre: String(datos.get(`${p}.nombre`)).trim(),
      descripcion: String(datos.get(`${p}.descripcion`)).trim(),
      series: Number(datos.get(`${p}.series`)),
      repeticiones: tiempo ? null : cantidad,
      duracionSegundos: tiempo ? cantidad : null,
      peso: numeroOpcional(datos, `${p}.peso`),
    };
    return { id: numeroOpcional(datos, `${p}.id`), ejercicio };
  });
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
      <Button variant="secondary"
        onClick={() => setGrupos(actuales => [...actuales, crypto.randomUUID()])}>
        Agregar otra rutina
      </Button>
    </>
  );
}