import { useQuery } from '@tanstack/react-query';

import { getApiErrorMessage } from '../../../core/api';
import { Button, Card, Cargando, Empty } from '../../../shared/ui';
import { etiquetaEnum } from '../../../shared/utils';
import { obtenerEntrenamiento } from '../api/entrenamientos.api';
import {
  AgregarRutinaForm,
  CompletarRutinaForm,
  EditarRutinaForm,
  ObjetivoForm,
  ResultadoForm,
} from './AccionesEntrenamiento';
import { PlanificacionForm } from './PlanificacionForm';

interface Props {
  idEntrenamiento: number;
  // El panel del entrenador pasa el ID del perfil que está consultando.
  boxeadorId?: number;
}

export function DetalleEntrenamiento({ idEntrenamiento, boxeadorId }: Props) {
  const consulta = useQuery({
    queryKey: ['entrenamientos', 'detalle', idEntrenamiento],
    queryFn: () => obtenerEntrenamiento(idEntrenamiento),
  });

  if (consulta.isPending) return <Cargando />;

  if (consulta.isError) {
    return (
      <Card>
        <p className="error-text" role="alert">
          {getApiErrorMessage(consulta.error)}
        </p>
        <Button variant="secondary" onClick={() => void consulta.refetch()}>
          Reintentar
        </Button>
      </Card>
    );
  }

  const entrenamiento = consulta.data;
  const boxeadorEditable = entrenamiento.puedeEditar ? boxeadorId : undefined;

  return (
    <section aria-label="Detalle del entrenamiento">
      <Card>
        <h3>{etiquetaEnum(entrenamiento.tipoEntrenamiento)}</h3>
        <p>
          Desde {entrenamiento.fechaInicio}
          {entrenamiento.fechaFin && ` hasta ${entrenamiento.fechaFin}`}
        </p>
        {entrenamiento.fechaPelea && (
          <p>Fecha de pelea: {entrenamiento.fechaPelea}</p>
        )}
      </Card>

      {boxeadorId !== undefined && boxeadorEditable === undefined && (
        <p className="mu">Solo lectura · La edición está reservada al entrenador responsable.</p>
      )}

      {boxeadorEditable !== undefined && (
        <PlanificacionForm boxeadorId={boxeadorEditable} inicial={entrenamiento} />
      )}

      {entrenamiento.rutinas.map((rutina, indice) => (
        <Card key={rutina.idRutina}>
          <h3>Rutina {indice + 1}</h3>
          <p className="mu">{rutina.completada ? 'Realizada' : 'Pendiente'}</p>

          {rutina.ejercicios.map(ejercicio => (
            <div key={ejercicio.idEjercicio}>
              <h4>{ejercicio.nombre}</h4>
              <p>{ejercicio.descripcion}</p>
              <p>
                {ejercicio.series} series ×{' '}
                {ejercicio.duracionSegundos !== null
                  ? `${ejercicio.duracionSegundos} segundos`
                  : `${ejercicio.repeticiones} repeticiones`}
                {ejercicio.peso !== null && ` · ${ejercicio.peso} kg`}
              </p>

              {/* Mostramos los valores reales cuando el boxeador los informó. */}
              <p className="mu">
                {ejercicio.completado ? 'Completado' : 'Pendiente'}
                {ejercicio.repeticionesRealizadas !== null &&
                  ` · ${ejercicio.repeticionesRealizadas} repeticiones realizadas`}
                {ejercicio.segundosRealizados !== null &&
                  ` · ${ejercicio.segundosRealizados} segundos realizados`}
                {ejercicio.pesoRealizado !== null &&
                  ` · ${ejercicio.pesoRealizado} kg realizados`}
              </p>

              {boxeadorId === undefined && (
                <ResultadoForm rutinaId={rutina.idRutina} ejercicio={ejercicio} />
              )}
            </div>
          ))}

          {boxeadorEditable !== undefined && (
            <EditarRutinaForm
              rutina={rutina}
              boxeadorId={boxeadorEditable}
              ultima={entrenamiento.rutinas.length === 1}
            />
          )}
          {boxeadorId === undefined && !rutina.completada && (
            <CompletarRutinaForm rutinaId={rutina.idRutina} />
          )}
        </Card>
      ))}

      {boxeadorEditable !== undefined && (
        <AgregarRutinaForm planId={idEntrenamiento} boxeadorId={boxeadorEditable} />
      )}

      <Card>
        <h3>Objetivos</h3>

        {entrenamiento.objetivos.length === 0 ? (
          <Empty titulo="Todavía no hay objetivos asignados" />
        ) : (
          <ul>
            {entrenamiento.objetivos.map(objetivo => (
              <li key={objetivo.idObjetivo}>
                {objetivo.descripcion}
                {objetivo.pesoObjetivo !== null && ` · ${objetivo.pesoObjetivo} kg`}
                {boxeadorEditable !== undefined && (
                  <ObjetivoForm planId={idEntrenamiento} objetivo={objetivo} />
                )}
              </li>
            ))}
          </ul>
        )}

        {/* Fuera del listado para que se pueda agregar el primer objetivo. */}
        {boxeadorEditable !== undefined && <ObjetivoForm planId={idEntrenamiento} />}
      </Card>
    </section>
  );
}
