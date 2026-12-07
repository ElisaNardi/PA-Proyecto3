import { Rol } from '../../../core/types';
import { Card, Cargando, Empty, ViewHeader } from '../../../shared/ui';
import { etiquetaEnum } from '../../../shared/utils';
import { AdvertenciaLesionesActivas } from '../../lesiones';
import { useAuth } from '../../../core/auth';
import { usePerfilUsuario } from '../hooks/usePerfilUsuario';

const guion = '—';

export default function MiPerfilPage() {
  const { usuario } = useAuth();
  const { data, isPending, isError, error } = usePerfilUsuario();

  if (!usuario) return null;
  if (isPending) return <Cargando />;
  if (isError) {
    return (
      <Empty
        titulo="No se pudo cargar el perfil"
        descripcion={error instanceof Error ? error.message : 'Intentá nuevamente.'}
      />
    );
  }

  const subtitulo = [
    data.categoria ? etiquetaEnum(data.categoria) : null,
    data.sexo ? etiquetaEnum(data.sexo) : null,
  ].filter(Boolean).join(' · ') || etiquetaEnum(data.rol);

  const datosUsuario: [string, string][] = [
    ['Nombre', data.nombre],
    ['Email', data.email],
    ['Rol', etiquetaEnum(data.rol)],
  ];

  return (
    <>
      <ViewHeader titulo="Mi perfil" subtitulo={subtitulo} />

      {data.rol === Rol.BOXEADOR && (
        <>
          <div className="grid two">
            <div className="stat">
              <div className="lbl">Categoría visible</div>
              <div className="val">{data.categoria ? etiquetaEnum(data.categoria) : guion}</div>
            </div>
            <div className="stat">
              <div className="lbl">Sexo</div>
              <div className="val">{data.sexo ? etiquetaEnum(data.sexo) : guion}</div>
            </div>
            <div className="stat">
              <div className="lbl">Peso inicial</div>
              <div className="val">
                {data.pesoInicial ?? guion}
                {data.pesoInicial !== null && <span className="u">kg</span>}
              </div>
            </div>
            <div className="stat">
              <div className="lbl">Altura inicial</div>
              <div className="val">
                {data.alturaInicial ?? guion}
                {data.alturaInicial !== null && <span className="u">cm</span>}
              </div>
            </div>
            <div className="stat">
              <div className="lbl">Peso actual</div>
              <div className="val">
                {data.pesoActual ?? guion}
                {data.pesoActual !== null && <span className="u">kg</span>}
              </div>
            </div>
            <div className="stat">
              <div className="lbl">Envergadura</div>
              <div className="val">
                {data.envergadura ?? guion}
                {data.envergadura !== null && <span className="u">cm</span>}
              </div>
            </div>
          </div>
          <AdvertenciaLesionesActivas idBoxeador={data.idUsuario} />
        </>
      )}

      <Card style={{ marginTop: 16 }}>
        <h3 className="sec">Datos de usuario</h3>
        {datosUsuario.map(([etiqueta, valor]) => (
          <div className="list-item" key={etiqueta} style={{ padding: '10px 0' }}>
            <span className="mu">{etiqueta}</span>
            <span style={{ overflowWrap: 'anywhere', textAlign: 'right' }}>{valor}</span>
          </div>
        ))}
      </Card>
    </>
  );
}
