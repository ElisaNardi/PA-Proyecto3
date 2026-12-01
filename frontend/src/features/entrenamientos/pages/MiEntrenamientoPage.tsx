import { ViewHeader } from '../../../shared/ui';
import { PanelEntrenamientos } from '../components/PanelEntrenamientos';

export default function MiEntrenamientoPage() {
  return (
    <>
      <ViewHeader titulo="Mi entrenamiento" subtitulo="Lo que te asignó tu entrenador." />
      {/* El backend obtiene la identidad del boxeador desde el token. */}
      <PanelEntrenamientos />
    </>
  );
}