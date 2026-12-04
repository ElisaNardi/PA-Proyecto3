import { useId, useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getApiErrorMessage } from '../../../core/api';
import { EstadoSugerencia } from '../../../core/types';
import { Button, Card, Cargando, Empty, ErrorFormulario, Field, Tag } from '../../../shared/ui';
import { formatearFecha } from '../../../shared/utils';
import { enviarSugerencia, listarSugerencias, resolverSugerencia } from '../api/sugerencias.api';
import type { Resolucion } from '../api/sugerencias.api';

const etiquetas = {
  [EstadoSugerencia.PENDIENTE]: 'Pendiente',
  [EstadoSugerencia.TOMADA_EN_CUENTA]: 'Tomada en cuenta',
  [EstadoSugerencia.NO_TOMADA_EN_CUENTA]: 'No tomada en cuenta',
};
const maximo = 255;
const decisiones: readonly Resolucion[] = [
  EstadoSugerencia.TOMADA_EN_CUENTA,
  EstadoSugerencia.NO_TOMADA_EN_CUENTA,
];

export function PanelSugerencias({ usuarioId, entrenador }: { usuarioId: number; entrenador: boolean }) {
  const [texto, setTexto] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [filtro, setFiltro] = useState<EstadoSugerencia | ''>('');
  const textoId = useId();
  const filtroId = useId();
  const cache = useQueryClient();
  const clave = ['sugerencias', entrenador ? 'entrenador' : 'boxeador', usuarioId] as const;
  const consulta = useQuery({ queryKey: clave, queryFn: () => listarSugerencias(usuarioId, entrenador) });
  const envio = useMutation({
    mutationFn: (mensaje: string) => enviarSugerencia(usuarioId, mensaje),
    onSuccess: () => {
      setTexto('');
      setMensaje('Sugerencia enviada.');
      return cache.invalidateQueries({ queryKey: clave });
    },
  });
  const resolucion = useMutation({
    mutationFn: ({ id, estado }: { id: number; estado: Resolucion }) => resolverSugerencia(id, estado),
    onSuccess: () => {
      setMensaje('Decisión guardada.');
      return cache.invalidateQueries({ queryKey: clave });
    },
  });

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const mensaje = texto.trim();
    if (mensaje && !envio.isPending) {
      setMensaje('');
      envio.mutate(mensaje);
    }
  }

  const sugerencias = (consulta.data ?? []).filter(s => !filtro || s.estado === filtro);
  sugerencias.sort((a, b) =>
    Number(b.estado === EstadoSugerencia.PENDIENTE) - Number(a.estado === EstadoSugerencia.PENDIENTE)
    || b.idSugerencia - a.idSugerencia,
  );

  return (
    <>
      {!entrenador && (
        <Card>
          <form onSubmit={enviar}>
            <Field label="¿Qué te gustaría trabajar o cómo te sentís?" htmlFor={textoId}>
              <textarea id={textoId} rows={3} required maxLength={maximo}
                value={texto} onChange={e => setTexto(e.target.value)} />
            </Field>
            <div className="actions between">
              <span className="mu">{texto.length}/{maximo} caracteres</span>
              <Button type="submit" disabled={!texto.trim() || envio.isPending}>
                {envio.isPending ? 'Enviando…' : 'Enviar sugerencia'}
              </Button>
            </div>
            {envio.isError && <ErrorFormulario mensaje={getApiErrorMessage(envio.error)} />}
          </form>
        </Card>
      )}

      <Card>
        <div className="card-head"><h3>{entrenador ? 'Bandeja de sugerencias' : 'Mis sugerencias enviadas'}</h3></div>
        <Field label="Estado" htmlFor={filtroId}>
          <select id={filtroId} value={filtro} onChange={e => setFiltro(e.target.value as EstadoSugerencia | '')}>
            <option value="">Todos</option>
            {Object.values(EstadoSugerencia).map(estado => (
              <option key={estado} value={estado}>{etiquetas[estado]}</option>
            ))}
          </select>
        </Field>

        {mensaje && <p role="status" className="mu">{mensaje}</p>}
        {resolucion.isError && <ErrorFormulario mensaje={getApiErrorMessage(resolucion.error)} />}
        {consulta.isPending && <Cargando />}
        {consulta.isError && (
          <>
            <ErrorFormulario mensaje={getApiErrorMessage(consulta.error)} />
            <Button variant="secondary" onClick={() => void consulta.refetch()}>Reintentar</Button>
          </>
        )}
        {consulta.isSuccess && sugerencias.length === 0 && <Empty titulo="No hay sugerencias para mostrar" />}

        {sugerencias.map(s => (
          <article key={s.idSugerencia} className="sugerencia-item">
            <div className="actions between">
              <span className="mu">
                {entrenador && <strong>{s.nombreBoxeador} · </strong>}
                {s.fechaEnvio ? formatearFecha(s.fechaEnvio) : 'Sin fecha de envío'}
              </span>
              <Tag tono={s.estado === EstadoSugerencia.PENDIENTE ? 'aviso'
                : s.estado === EstadoSugerencia.TOMADA_EN_CUENTA ? 'ok' : 'neutro'}>
                {etiquetas[s.estado]}
              </Tag>
            </div>
            <p className="sugerencia-texto">{s.texto}</p>
            {s.fechaResolucion && <p className="mu">Resuelta el {formatearFecha(s.fechaResolucion)}</p>}
            {entrenador && s.estado === EstadoSugerencia.PENDIENTE && (
              <div className="actions">
                {decisiones.map(estado => (
                  <Button key={estado} size="sm"
                    variant={estado === EstadoSugerencia.TOMADA_EN_CUENTA ? 'ok' : 'secondary'}
                    disabled={resolucion.isPending}
                    onClick={() => {
                      setMensaje('');
                      resolucion.mutate({ id: s.idSugerencia, estado });
                    }}>
                    {etiquetas[estado]}
                  </Button>
                ))}
              </div>
            )}
          </article>
        ))}
      </Card>
    </>
  );
}
