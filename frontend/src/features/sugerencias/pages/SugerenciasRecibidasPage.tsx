import { useAuth } from '../../../core/auth';
import { ViewHeader } from '../../../shared/ui';
import { PanelSugerencias } from '../components/PanelSugerencias';

export default function SugerenciasRecibidasPage() {
  const { usuario } = useAuth();
  if (!usuario) return null;

  return (
    <>
      <ViewHeader titulo="Sugerencias recibidas" subtitulo="Marcá si la tuviste en cuenta al planificar." />
      <PanelSugerencias usuarioId={usuario.idUsuario} entrenador={true} />
    </>
  );
}
