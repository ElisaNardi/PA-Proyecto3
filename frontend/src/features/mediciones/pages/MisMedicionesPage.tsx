import { useState } from 'react';
import { Button, IconPlus, ViewHeader } from '../../../shared/ui';
import { MedicionForm, MedicionesHistorial, IndicadorProgreso } from '../components';
import { useMediciones } from '../hooks/useMediciones';
import { obtenerUltimas } from '../utils/medicion.utils';

export default function MisMedicionesPage() {
  const { data: mediciones, isLoading, error } = useMediciones();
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

      {/* Indicador de progreso */}
      <IndicadorProgreso 
        medicionActual={medicionActual}
        medicionAnterior={medicionAnterior}
      />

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
            />
            <div className="actions">
              <Button variant="secondary" onClick={() => setMostrarFormulario(false)}>
                Cancelar
              </Button>
            </div>
          </>
        )}
      </div>

      {/* Histórico de mediciones */}
      <div className="mediciones-section">
        <h2>Histórico de Mediciones</h2>
        <MedicionesHistorial 
          mediciones={mediciones}
          isLoading={isLoading}
        />
        {error && (
          <div className="error-message">
            Error al cargar mediciones: {error instanceof Error ? error.message : 'Desconocido'}
          </div>
        )}
      </div>
    </>
  );
}
