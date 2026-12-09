import { Card } from '../../../shared/ui';
import type { EjercicioDetalle, Objetivo, RutinaDetalle } from '../types/entrenamiento.types';
import {
  agregarRutina, completarRutina, eliminarRutina, guardarObjetivo,
  modificarRutina, registrarResultado,
} from '../api/entrenamientos.api';
import { FormularioAccion } from './FormularioAccion';
import { exigirValido, numeroOpcional } from './FormularioAccion.utils';
import { EditorRutina } from './EditorRutinas';
import { leerEjercicios } from './EditorRutinas.utils';
import { useAvisoLesiones } from './PlanificacionForm.utils';
import { LONGITUDES_ENTRENAMIENTO, RANGO_PESO_OBJETIVO, RANGOS_EJERCICIO } from '../utils/limites-entrenamiento';
import { validarEjercicios, validarObjetivo, validarResultado } from '../utils/validaciones-entrenamiento';

// HU-02. El mismo formulario sirve para crear o editar un objetivo.
export function ObjetivoForm({ planId, objetivo }: { planId: number; objetivo?: Objetivo }) {
  return (
    <FormularioAccion
      titulo={objetivo ? 'Editar objetivo' : 'Agregar objetivo'}
      enviar={datos => {
        const descripcion = String(datos.get('descripcion')).trim();
        const pesoObjetivo = numeroOpcional(datos, 'peso');
        exigirValido(validarObjetivo(descripcion, pesoObjetivo));
        return guardarObjetivo(planId, { descripcion, pesoObjetivo }, objetivo?.idObjetivo);
      }}
    >
      <label className="field">Descripción de la meta
        <input name="descripcion" defaultValue={objetivo?.descripcion}
          maxLength={LONGITUDES_ENTRENAMIENTO.descripcionObjetivo} required pattern=".*\S.*" />
      </label>
      <label className="field">Peso objetivo en kg (opcional)
        <input name="peso" type="number" min={RANGO_PESO_OBJETIVO.min} max={RANGO_PESO_OBJETIVO.max} step="0.01"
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
      enviar={datos => {
        const resultado = {
          pesoRealizado: numeroOpcional(datos, 'peso'),
          segundosRealizados: porTiempo ? numeroOpcional(datos, 'cantidad') : null,
          repeticionesRealizadas: porTiempo ? null : numeroOpcional(datos, 'cantidad'),
        };
        exigirValido(validarResultado(resultado));
        return registrarResultado(rutinaId, ejercicio.idEjercicio, resultado);
      }}
    >
      <label className="field">
        {porTiempo ? 'Segundos realizados' : 'Repeticiones realizadas'}
        <input name="cantidad" type="number" min="0"
          max={porTiempo ? RANGOS_EJERCICIO.segundosRealizados.max : RANGOS_EJERCICIO.repeticionesRealizadas.max} step="1"
          defaultValue={(porTiempo ? ejercicio.segundosRealizados : ejercicio.repeticionesRealizadas) ?? ''} />
      </label>
      <label className="field">Peso realizado en kg (opcional)
        <input name="peso" type="number" min={RANGOS_EJERCICIO.pesoRealizado.min} max={RANGOS_EJERCICIO.pesoRealizado.max} step="0.01"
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
        enviar={datos => {
          const ejercicios = leerEjercicios(datos, 'nueva').map(f => f.ejercicio);
          exigirValido(validarEjercicios(ejercicios));
          return agregarRutina(planId, ejercicios);
        }}>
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

    exigirValido(validarEjercicios(filas.map(f => f.ejercicio)));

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