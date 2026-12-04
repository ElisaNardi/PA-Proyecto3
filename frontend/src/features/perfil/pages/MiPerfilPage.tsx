import { useAuth } from '../../../core/auth';
import { Rol } from '../../../core/types';
import { Tag, ViewHeader } from '../../../shared/ui';
import { etiquetaEnum } from '../../../shared/utils';

import { DatosPerfil } from '../components/DatosPerfil';
import { PerfilBoxeador } from '../components/PerfilBoxeador';

export default function MiPerfilPage() {
  const { usuario } = useAuth();
  if (!usuario) return null;

  return (
    <>
      <ViewHeader titulo="Mi perfil" subtitulo="Tus datos en EVOBOX." />
      {usuario.rol === Rol.BOXEADOR ? (
        <PerfilBoxeador idBoxeador={usuario.idUsuario} />
      ) : (
        <DatosPerfil
          titulo="Mis datos"
          datos={[
            { etiqueta: 'Nombre', valor: usuario.nombre },
            { etiqueta: 'Rol', valor: <Tag>{etiquetaEnum(usuario.rol)}</Tag> },
          ]}
        />
      )}
    </>
  );
}
