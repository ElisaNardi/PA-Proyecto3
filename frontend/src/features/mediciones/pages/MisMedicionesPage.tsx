import { useState } from 'react';
import { getApiErrorMessage } from '../../../core/api';
import { Button, ErrorCarga, IconPlus, ViewHeader } from '../../../shared/ui';
import { MedicionForm, MedicionesHistorial, IndicadorProgreso } from '../components';
import { useMediciones } from '../hooks/useMediciones';
import { obtenerUltimas } from '../utils/medicion.utils';

export default function MisMedicionesPage() {
  const { data: mediciones, isLoading, isError, error, refetch, isFetching } = useMediciones();
  const [mostrarFormulario, setMostrarFormulario] = useState(false);

  const ultimas = mediciones ? obtenerUltimas(mediciones, 2) : [];
  const medicionActual = ultimas[0];
  const medicionAnterior = ultimas[1];

  return (
    <>
      <ViewHeader 
        titulo="Mediciones físicas" 
        subtitulo="Peso y altura son obligatorios, el resto es opcional." 
      />

      {/* Indicador de progreso: solo con datos. Sin mediciones, carga o error se muestra un único estado (el del histórico). */}
      {!isError && !isLoading && medicionActual && (
        <IndicadorProgreso
          medicionActual={medicionActual}
          medicionAnterior={medicionAnterior}
        />
      )}

      {/* Sección de formulario */}
      <div className="mediciones-section">
        {!mostrarFormulario && (
          <div className="actions">
            <Button onClick={() => setMostrarFormulario(true)}>
              <IconPlus /> Agregar medición
            </Button>
          </div>
        )}
        
        {mostrarFormulario && (
          <>
            <MedicionForm
              onSuccess={() => setMostrarFormulario(false)}
              onCancelar={() => setMostrarFormulario(false)}
            />
          </>
        )}
      </div>

      {/* Histórico de mediciones */}
      <div className="mediciones-section">
        <h2>Histórico de Mediciones</h2>
        {isError ? (
          <ErrorCarga
            titulo="No se pudieron cargar las mediciones"
            mensaje={getApiErrorMessage(error)}
            onReintentar={() => void refetch()}
            reintentando={isFetching}
          />
        ) : (
          <MedicionesHistorial
            mediciones={mediciones}
            isLoading={isLoading}
          />
        )}
      </div>
    </>
  );
}
