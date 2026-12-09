import { Card } from '../../../shared/ui';
import type { EjercicioDetalle, Objetivo, RutinaDetalle } from '../types/entrenamiento.types';
import {
  agregarRutina, completarRutina, eliminarRutina, guardarObjetivo,
  modificarRutina, registrarResultado,
} from '../api/entrenamientos.api';
import { FormularioAccion } from './FormularioAccion';
import { numeroOpcional } from './FormularioAccion.utils';
import { EditorRutina } from './EditorRutinas';
import { leerEjercicios } from './EditorRutinas.utils';
import { useAvisoLesiones } from './PlanificacionForm.utils';

// HU-02. El mismo formulario sirve para crear o editar un objetivo.
export function ObjetivoForm({ planId, objetivo }: { planId: number; objetivo?: Objetivo }) {
  return (
    <FormularioAccion
      titulo={objetivo ? 'Editar objetivo' : 'Agregar objetivo'}
      enviar={datos => guardarObjetivo(planId, {
        descripcion: String(datos.get('descripcion')).trim(),
        pesoObjetivo: numeroOpcional(datos, 'peso'),
      }, objetivo?.idObjetivo)}
    >
      <label className="field">Descripción de la meta
        <input name="descripcion" defaultValue={objetivo?.descripcion}
          maxLength={255} required pattern=".*\S.*" />
      </label>
      <label className="field">Peso objetivo en kg (opcional)
        <input name="peso" type="number" min="0.01" max="999.99" step="0.01"
          defaultValue={objetivo?.pesoObjetivo ?? ''} />
      </label>
    </FormularioAccion>
  );
}

// HU-04. El modo del ejercicio define qué medida real se puede informar.
export function ResultadoForm({ rutinaId, ejercicio }: {
  rutinaId: number;
  ejercicio: EjercicioDetalle;
}) {
  const porTiempo = ejercicio.duracionSegundos !== null;

  return (
    <FormularioAccion
      titulo="Registrar resultado"
      enviar={datos => registrarResultado(rutinaId, ejercicio.idEjercicio, {
        pesoRealizado: numeroOpcional(datos, 'peso'),
        segundosRealizados: porTiempo ? numeroOpcional(datos, 'cantidad') : null,
        repeticionesRealizadas: porTiempo ? null : numeroOpcional(datos, 'cantidad'),
      })}
    >
      <label className="field">
        {porTiempo ? 'Segundos realizados' : 'Repeticiones realizadas'}
        <input name="cantidad" type="number" min="0" step="1"
          defaultValue={(porTiempo ? ejercicio.segundosRealizados : ejercicio.repeticionesRealizadas) ?? ''} />
      </label>
      <label className="field">Peso realizado en kg (opcional)
        <input name="peso" type="number" min="0" max="999.99" step="0.01"
          defaultValue={ejercicio.pesoRealizado ?? ''} />
      </label>
    </FormularioAccion>
  );
}

export function CompletarRutinaForm({ rutinaId }: { rutinaId: number }) {
  return (
    <FormularioAccion titulo="Completar rutina" confirmar="Marcar como realizada"
      enviar={() => completarRutina(rutinaId)}>
      <p>Se marcarán como completados los ejercicios pendientes de esta rutina.</p>
    </FormularioAccion>
  );
}

// HU-05. Una rutina nueva recibe ejercicios sin identificadores.
export function AgregarRutinaForm({ planId, boxeadorId }: { planId: number; boxeadorId: number }) {
  const advertencia = useAvisoLesiones(boxeadorId);
  return (
    <Card>
      <FormularioAccion titulo="Agregar rutina" {...advertencia}
        enviar={datos => agregarRutina(planId, leerEjercicios(datos, 'nueva').map(f => f.ejercicio))}>
        <EditorRutina grupo="nueva" />
      </FormularioAccion>
    </Card>
  );
}

export function EditarRutinaForm({ rutina, boxeadorId, ultima }: {
  rutina: RutinaDetalle;
  boxeadorId: number;
  ultima: boolean;
}) {
  const advertencia = useAvisoLesiones(boxeadorId);

  function guardar(datos: FormData) {
    const filas = leerEjercicios(datos, 'actual');
    const conservados = new Set(filas.map(f => f.id));

    // El PATCH distingue altas, modificaciones y bajas.
    // Enviamos solo los ejercicios existentes que realmente cambiaron.
    const cambios = filas.flatMap(({ id, ejercicio }) => {
      if (id === null) return [];
      const original = rutina.ejercicios.find(e => e.idEjercicio === id);
      if (!original) return [];
      const claves = Object.keys(ejercicio) as (keyof typeof ejercicio)[];
      return claves.some(campo => ejercicio[campo] !== original[campo])
        ? [{ idEjercicio: id, ...ejercicio }]
        : [];
    });

    const nuevos = filas.filter(f => f.id === null).map(f => f.ejercicio);
    const bajas = rutina.ejercicios
      .filter(e => !conservados.has(e.idEjercicio))
      .map(e => e.idEjercicio);

    if (nuevos.length + cambios.length + bajas.length === 0) {
      return Promise.resolve();
    }

    return modificarRutina(rutina.idRutina, {
      ejerciciosNuevos: nuevos,
      ejerciciosAEditar: cambios,
      ejerciciosAEliminar: bajas,
    });
  }

  return (
    <>
      <FormularioAccion titulo="Editar rutina" enviar={guardar} {...advertencia}>
        <EditorRutina grupo="actual" iniciales={rutina.ejercicios} />
      </FormularioAccion>

      {ultima ? (
        <p className="mu">El entrenamiento debe conservar al menos una rutina.</p>
      ) : (
        <FormularioAccion titulo="Eliminar rutina" confirmar="Sí, eliminar rutina"
          peligro enviar={() => eliminarRutina(rutina.idRutina)} {...advertencia}>
          <p>Se quitará esta rutina con sus ejercicios de la planificación.</p>
        </FormularioAccion>
      )}
    </>
  );
}