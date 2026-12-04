import { useAuth } from '../../../core/auth';
import { Empty, ViewHeader } from '../../../shared/ui';

import { PanelNutricion } from '../components/PanelNutricion';

export default function MiNutricionPage() {
  const { usuario } = useAuth();

  if (!usuario) return <Empty titulo="Sesión no disponible" />;

  return (
    <>
      <ViewHeader titulo="Nutrición" subtitulo="Tu meta calórica y la comparación de tus consumos." />
      <PanelNutricion idBoxeador={usuario.idUsuario} modo="boxeador" />
    </>
  );
}
