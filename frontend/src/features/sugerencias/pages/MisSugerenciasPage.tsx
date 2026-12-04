import { useAuth } from '../../../core/auth';
import { ViewHeader } from '../../../shared/ui';
import { PanelSugerencias } from '../components/PanelSugerencias';

export default function MisSugerenciasPage() {
  const { usuario } = useAuth();
  if (!usuario) return null;

  return (
    <>
      <ViewHeader titulo="Sugerencias" subtitulo="No son vinculantes: tu entrenador decide." />
      <PanelSugerencias usuarioId={usuario.idUsuario} entrenador={false} />
    </>
  );
}
