import { Card, Bar, IconScale, IconApple } from '../../../shared/ui';
import type { MedicionFisica } from '../types';
import { formatearMedida } from '../utils/medicion.utils';

interface IndicadorProgresoProps {
  medicionActual?: MedicionFisica;
  medicionAnterior?: MedicionFisica;
}

export function IndicadorProgreso({
  medicionActual,
  medicionAnterior,
}: IndicadorProgresoProps) {
  if (!medicionActual) {
    return (
      <Card>
        <div className="estado-vacio">
          <p>No hay mediciones registradas aún</p>
        </div>
      </Card>
    );
  }

  const cambioP = medicionAnterior
    ? medicionActual.peso - medicionAnterior.peso
    : null;

  const cambioGrasa = medicionAnterior && medicionActual.porcentajeGrasa && medicionAnterior.porcentajeGrasa
    ? medicionActual.porcentajeGrasa - medicionAnterior.porcentajeGrasa
    : null;

  const mejora = cambioP !== null && cambioP <= 0;

  return (
    <div className="progreso-cards">
      <Card>
        <div className="card-content">
          <div className="card-header">
            <IconScale />
            <h3>Peso Actual</h3>
          </div>
          <div className="valor-grande">
            {formatearMedida(medicionActual.peso, 'kg')}
          </div>
          {cambioP !== null && (
            <p className={`cambio ${mejora ? 'positivo' : 'negativo'}`}>
              {mejora ? '↓' : '↑'} {Math.abs(cambioP).toFixed(1)} kg desde última medición
            </p>
          )}
        </div>
      </Card>

      <Card>
        <div className="card-content">
          <div className="card-header">
            <IconApple />
            <h3>Categoría</h3>
          </div>
          <div className="valor-grande">
            {medicionActual.categoriaPeso}
          </div>
        </div>
      </Card>

      {medicionActual.porcentajeGrasa !== null && medicionActual.porcentajeGrasa !== undefined && (
        <Card>
          <div className="card-content">
            <div className="card-header">
              <h3>Porcentaje de Grasa</h3>
            </div>
            <Bar porcentaje={medicionActual.porcentajeGrasa} etiqueta={`${medicionActual.porcentajeGrasa.toFixed(1)}%`} />
            {cambioGrasa !== null && (
              <p className={`cambio ${cambioGrasa <= 0 ? 'positivo' : 'negativo'}`}>
                {cambioGrasa > 0 ? '↑' : '↓'} {Math.abs(cambioGrasa).toFixed(1)}% desde última medición
              </p>
            )}
          </div>
        </Card>
      )}

      <Card>
        <div className="card-content">
          <div className="card-header">
            <h3>Medidas</h3>
          </div>
          <div className="medidas-grid">
            <div>
              <span className="label">Altura</span>
              <span className="valor">{formatearMedida(medicionActual.altura, 'cm')}</span>
            </div>
            {medicionActual.envergadura && (
              <div>
                <span className="label">Envergadura</span>
                <span className="valor">{formatearMedida(medicionActual.envergadura, 'cm')}</span>
              </div>
            )}
            {medicionActual.perimetros?.brazo && (
              <div>
                <span className="label">Brazo</span>
                <span className="valor">{formatearMedida(medicionActual.perimetros.brazo, 'cm')}</span>
              </div>
            )}
            {medicionActual.perimetros?.pecho && (
              <div>
                <span className="label">Pecho</span>
                <span className="valor">{formatearMedida(medicionActual.perimetros.pecho, 'cm')}</span>
              </div>
            )}
            {medicionActual.perimetros?.cintura && (
              <div>
                <span className="label">Cintura</span>
                <span className="valor">{formatearMedida(medicionActual.perimetros.cintura, 'cm')}</span>
              </div>
            )}
            {medicionActual.perimetros?.cadera && (
              <div>
                <span className="label">Cadera</span>
                <span className="valor">{formatearMedida(medicionActual.perimetros.cadera, 'cm')}</span>
              </div>
            )}
            {medicionActual.perimetros?.muslo && (
              <div>
                <span className="label">Muslo</span>
                <span className="valor">{formatearMedida(medicionActual.perimetros.muslo, 'cm')}</span>
              </div>
            )}
            {medicionActual.perimetros?.pantorrilla && (
              <div>
                <span className="label">Pantorrilla</span>
                <span className="valor">{formatearMedida(medicionActual.perimetros.pantorrilla, 'cm')}</span>
              </div>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}
