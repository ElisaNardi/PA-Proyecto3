import { getApiErrorMessage } from '../../../core/api';
import { Cargando, Empty, Tag } from '../../../shared/ui';
import { etiquetaEnum } from '../../../shared/utils';
import { usePerfilBoxeador } from '../../vinculos/hooks/usePerfilBoxeador';

import { DatosPerfil } from './DatosPerfil';

const guion = '—';

/** Perfil del propio boxeador: datos personales y su categoría de peso. */
export function PerfilBoxeador({ idBoxeador }: { idBoxeador: number }) {
  const perfil = usePerfilBoxeador(idBoxeador);

  if (perfil.isPending) return <Cargando />;
  if (perfil.isError) {
    return <Empty titulo="No se pudo cargar tu perfil" descripcion={getApiErrorMessage(perfil.error)} />;
  }

  const { data } = perfil;
  const medida = (valor: number | null, unidad: string) => (valor === null ? guion : `${valor} ${unidad}`);

  return (
    <>
      <div className="grid two">
        <div className="stat">
          <div className="lbl">Categoría</div>
          <div className="val" style={{ fontSize: 24 }}>
            {data.categoria ? <Tag>{etiquetaEnum(data.categoria)}</Tag> : guion}
          </div>
        </div>
        <div className="stat">
          <div className="lbl">Peso actual</div>
          <div className="val">
            {data.pesoActual ?? guion}
            {data.pesoActual !== null && <span className="u">kg</span>}
          </div>
        </div>
      </div>
      <div style={{ marginTop: 16 }}>
        <DatosPerfil
          titulo="Mis datos"
          datos={[
            { etiqueta: 'Nombre', valor: data.nombre },
            { etiqueta: 'Email', valor: data.email },
            { etiqueta: 'Sexo', valor: etiquetaEnum(data.sexo) },
            { etiqueta: 'Categoría', valor: data.categoria ? etiquetaEnum(data.categoria) : guion },
            { etiqueta: 'Peso inicial', valor: medida(data.pesoInicial, 'kg') },
            { etiqueta: 'Altura inicial', valor: medida(data.alturaInicial, 'cm') },
            { etiqueta: 'Envergadura', valor: medida(data.envergadura, 'cm') },
          ]}
        />
      </div>
    </>
  );
}
