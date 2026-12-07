import { Rol } from '../../../core/types';
import { Button, Card, Cargando, Empty, ViewHeader } from '../../../shared/ui';
import { etiquetaEnum } from '../../../shared/utils';
import { AdvertenciaLesionesActivas } from '../../lesiones';
import { useAuth } from '../../../core/auth';
import { usePerfilUsuario } from '../hooks/usePerfilUsuario';
import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { actualizarMiPerfil } from '../api/vinculos.api';

const guion = '—';

export default function MiPerfilPage() {
  const { usuario } = useAuth();
  const { data, isPending, isError, error } = usePerfilUsuario();
  const [editando, setEditando] = useState(false);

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
        {editando ? (
          <FormularioEditarPerfil perfil={data} onCerrar={() => setEditando(false)} />
        ) : (
          <>
            {datosUsuario.map(([etiqueta, valor]) => (
              <div className="list-item" key={etiqueta} style={{ padding: '10px 0' }}>
                <span className="mu">{etiqueta}</span>
                <span style={{ overflowWrap: 'anywhere', textAlign: 'right' }}>{valor}</span>
              </div>
            ))}
            <div className="actions" style={{ marginTop: 12 }}>
              <Button onClick={() => setEditando(true)}>Editar perfil</Button>
            </div>
          </>
        )}
      </Card>
    </>
  );
}

function FormularioEditarPerfil({
  perfil,
  onCerrar,
}: {
  perfil: NonNullable<ReturnType<typeof usePerfilUsuario>['data']>;
  onCerrar: () => void;
}) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({
    nombre: perfil.nombre,
    email: perfil.email,
    sexo: perfil.sexo ?? '',
  });
  const [error, setError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: actualizarMiPerfil,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['usuarios', 'perfil'] });
      onCerrar();
    },
    onError: (e: any) => setError(e?.response?.data?.message ?? 'No se pudo guardar'),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // mandar solo lo que cambió
    const payload: { nombre?: string; email?: string; sexo?: 'MASCULINO' | 'FEMENINO' } = {};
    if (form.nombre !== perfil.nombre) payload.nombre = form.nombre;
    if (form.email !== perfil.email) payload.email = form.email;
    if (form.sexo && form.sexo !== perfil.sexo) {
      payload.sexo = form.sexo as 'MASCULINO' | 'FEMENINO';
    }

    if (Object.keys(payload).length === 0) return onCerrar();
    mutation.mutate(payload);
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        aria-label="Nombre"
        value={form.nombre}
        onChange={(e) => setForm({ ...form, nombre: e.target.value })}
      />
      <input
        aria-label="Email"
        type="email"
        value={form.email}
        onChange={(e) => setForm({ ...form, email: e.target.value })}
      />
      {perfil.rol === Rol.BOXEADOR && (
        <select
          value={form.sexo}
          onChange={(e) => setForm({ ...form, sexo: e.target.value })}
        >
          <option value="">Seleccionar</option>
          <option value="MASCULINO">Masculino</option>
          <option value="FEMENINO">Femenino</option>
        </select>
      )}
      {error && <p role="alert">{error}</p>}
      <button type="submit" disabled={mutation.isPending}>Guardar</button>
      <button type="button" onClick={onCerrar}>Cancelar</button>
    </form>
  );
}
