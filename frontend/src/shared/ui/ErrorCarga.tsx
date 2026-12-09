import { Button } from './Button';

interface ErrorCargaProps {
  /** Mensaje ya traducido (getApiErrorMessage). */
  mensaje: string;
  titulo?: string;
  onReintentar?: () => void;
  reintentando?: boolean;
}

/** Estado de error cuando falla la carga de datos. Reemplaza al contenido: no se muestra junto a "vacío" ni a datos viejos. */
export function ErrorCarga({ mensaje, titulo = 'No se pudo cargar la información', onReintentar, reintentando = false }: ErrorCargaProps) {
  return (
    <div className="card">
      <div className="empty" role="alert">
        <h3 style={{ fontFamily: 'var(--f-body)', fontSize: 15 }}>{titulo}</h3>
        <p className="error-text">{mensaje}</p>
        {onReintentar && (
          <div className="actions" style={{ justifyContent: 'center', marginTop: 12 }}>
            <Button variant="secondary" size="sm" disabled={reintentando} onClick={onReintentar}>
              Reintentar
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
