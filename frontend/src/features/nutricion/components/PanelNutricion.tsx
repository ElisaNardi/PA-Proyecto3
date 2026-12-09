import { useState, type FormEvent } from 'react';

import { getApiErrorMessage } from '../../../core/api';
import { hoyISO, mananaISO } from '../../../shared/utils/fechas';
import { Button, Card, Cargando, Empty, Field, Tag, useToast } from '../../../shared/ui';

import { RANGOS_NUTRICION } from '../utils/limites-nutricion';
import { validarFechaConsumo, validarFechaPesaje, validarValoresNutricionales } from '../utils/validaciones-nutricion';
import {
  useCalcularReferencia,
  useObjetivosBoxeador,
  useRegistrarConsumo,
  useResumenNutricional,
  useResolverReferencia,
} from '../hooks/useNutricion';

interface PanelNutricionProps {
  idBoxeador: number;
  modo: 'boxeador' | 'entrenador';
}

const etiquetaEstado: Record<string, string> = {
  POR_DEBAJO: 'Por debajo',
  EN_RANGO: 'En rango',
  EXCEDIDO: 'Excedido',
};

const { calorias: rangoCalorias, macronutriente: rangoMacro } = RANGOS_NUTRICION;

const tonoEstado: Record<string, 'aviso' | 'ok' | 'peligro'> = {
  POR_DEBAJO: 'aviso',
  EN_RANGO: 'ok',
  EXCEDIDO: 'peligro',
};

export function PanelNutricion({ idBoxeador, modo }: PanelNutricionProps) {
  const { mostrar } = useToast();
  const resumen = useResumenNutricional(idBoxeador);
  const objetivos = useObjetivosBoxeador(undefined, modo === 'boxeador');
  const calcular = useCalcularReferencia(idBoxeador);
  const registrar = useRegistrarConsumo(idBoxeador);
  const resolver = useResolverReferencia(idBoxeador);

  const [objetivoId, setObjetivoId] = useState('');
  const [fechaPesaje, setFechaPesaje] = useState(mananaISO());
  const [fechaConsumo, setFechaConsumo] = useState(hoyISO());
  const [calorias, setCalorias] = useState('');
  const [proteinas, setProteinas] = useState('');
  const [carbohidratos, setCarbohidratos] = useState('');
  const [grasas, setGrasas] = useState('');
  const [ajustar, setAjustar] = useState(false);

  const referencia = resumen.data?.referenciaVigente;
  const pendiente = resumen.data?.referenciaPendiente;

  const calcularReferencia = async (event: FormEvent) => {
    event.preventDefault();
    if (!objetivoId) {
      mostrar('Seleccioná un objetivo.', 'info');
      return;
    }
    const fechaInvalida = validarFechaPesaje(fechaPesaje);
    if (fechaInvalida) {
      mostrar(fechaInvalida, 'info');
      return;
    }
    try {
      await calcular.mutateAsync({ objetivoId: Number(objetivoId), fechaPesaje });
      mostrar('Meta nutricional enviada para revisión.', 'ok');
    } catch (error) {
      mostrar(getApiErrorMessage(error), 'info');
    }
  };

  const registrarConsumo = async (event: FormEvent) => {
    event.preventDefault();
    const invalido =
      validarFechaConsumo(fechaConsumo) ??
      validarValoresNutricionales({ calorias, proteinas, carbohidratos, grasas }, 'consumidas');
    if (invalido) {
      mostrar(invalido, 'info');
      return;
    }
    try {
      await registrar.mutateAsync({
        fecha: fechaConsumo,
        caloriasConsumidas: Number(calorias),
        proteinasConsumidas: Number(proteinas),
        carbohidratosConsumidos: Number(carbohidratos),
        grasasConsumidas: Number(grasas),
      });
      setCalorias('');
      setProteinas('');
      setCarbohidratos('');
      setGrasas('');
      mostrar('Consumo registrado.', 'ok');
    } catch (error) {
      mostrar(getApiErrorMessage(error), 'info');
    }
  };

  const aprobar = async () => {
    if (!pendiente) return;
    try {
      await resolver.mutateAsync({
        idReferencia: pendiente.idReferenciaNutricional,
        datos: { accion: 'APROBAR' },
      });
      setAjustar(false);
      mostrar('Meta aprobada.', 'ok');
    } catch (error) {
      mostrar(getApiErrorMessage(error), 'info');
    }
  };

  if (resumen.isPending) return <Cargando />;
  if (resumen.isError) {
    return <Empty titulo="No se pudo cargar la nutrición" descripcion={getApiErrorMessage(resumen.error)} />;
  }

  const datos = resumen.data;

  return (
    <>
      {modo === 'boxeador' && (
        <Card>
          <div className="card-head">
            <h3>Calcular meta nutricional</h3>
          </div>
          {objetivos.isPending ? (
            <Cargando />
          ) : objetivos.isError ? (
            <p className="error-text">{getApiErrorMessage(objetivos.error)}</p>
          ) : (
            <form noValidate onSubmit={calcularReferencia}>
              <div className="field-row">
                <Field label="Objetivo" htmlFor="objetivo-nutricion">
                  <select
                    id="objetivo-nutricion"
                    required
                    value={objetivoId}
                    onChange={(event) => setObjetivoId(event.target.value)}
                  >
                    <option value="">Seleccionar objetivo</option>
                    {objetivos.data?.map((objetivo) => (
                      <option key={objetivo.idObjetivo} value={objetivo.idObjetivo}>
                        {objetivo.descripcion}
                        {objetivo.pesoObjetivo ? ` · ${objetivo.pesoObjetivo} kg` : ''}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Fecha de pesaje" htmlFor="fecha-pesaje">
                  <input
                    id="fecha-pesaje"
                    type="date"
                    required
                    min={mananaISO()}
                    value={fechaPesaje}
                    onChange={(event) => setFechaPesaje(event.target.value)}
                  />
                </Field>
              </div>
              {!objetivos.data?.length && <p className="hint">Tu entrenador todavía no definió objetivos para tus entrenamientos.</p>}
              <Button type="submit" disabled={calcular.isPending || !objetivos.data?.length}>
                {calcular.isPending ? 'Calculando…' : 'Calcular y enviar para revisión'}
              </Button>
            </form>
          )}
        </Card>
      )}

      {pendiente && (
        <Card>
          <div className="card-head">
            <h3>{modo === 'entrenador' ? 'Meta nutricional para revisar' : 'Meta nutricional enviada al entrenador'}</h3>
            <Tag tono="aviso">En revisión</Tag>
          </div>
          <div className="grid">
            <div className="stat"><span className="lbl">Calorías</span><div className="val">{pendiente.caloriasDiarias}<span className="u">kcal</span></div></div>
            <div className="stat"><span className="lbl">Proteínas</span><div className="val">{pendiente.proteinas}<span className="u">g</span></div></div>
            <div className="stat"><span className="lbl">Carbohidratos</span><div className="val">{pendiente.carbohidratos}<span className="u">g</span></div></div>
            <div className="stat"><span className="lbl">Grasas</span><div className="val">{pendiente.grasas}<span className="u">g</span></div></div>
          </div>

          {modo === 'entrenador' && (!ajustar ? (
            <div className="actions end">
              <Button variant="secondary" onClick={() => setAjustar(true)}>Ajustar manualmente</Button>
              <Button variant="ok" onClick={aprobar} disabled={resolver.isPending}>Aprobar meta nutricional</Button>
            </div>
          ) : (
            <form noValidate onSubmit={async (event) => {
              event.preventDefault();
              const valores = new FormData(event.currentTarget);
              const texto = (nombre: string) => String(valores.get(nombre) ?? '');
              const invalido = validarValoresNutricionales({
                calorias: texto('ajuste-calorias'),
                proteinas: texto('ajuste-proteinas'),
                carbohidratos: texto('ajuste-carbohidratos'),
                grasas: texto('ajuste-grasas'),
              }, 'diarias');
              if (invalido) {
                mostrar(invalido, 'info');
                return;
              }
              try {
                await resolver.mutateAsync({
                  idReferencia: pendiente.idReferenciaNutricional,
                  datos: {
                    accion: 'AJUSTAR',
                    caloriasDiarias: Number(texto('ajuste-calorias')),
                    proteinas: Number(texto('ajuste-proteinas')),
                    carbohidratos: Number(texto('ajuste-carbohidratos')),
                    grasas: Number(texto('ajuste-grasas')),
                  },
                });
                setAjustar(false);
                mostrar('Meta ajustada.', 'ok');
              } catch (error) {
                mostrar(getApiErrorMessage(error), 'info');
              }
            }}>
              <div className="field-row">
                <Field label="Calorías" htmlFor="ajuste-calorias"><input id="ajuste-calorias" name="ajuste-calorias" type="number" min={rangoCalorias.min} max={rangoCalorias.max} step="0.01" required defaultValue={pendiente.caloriasDiarias} /></Field>
                <Field label="Proteínas" htmlFor="ajuste-proteinas"><input id="ajuste-proteinas" name="ajuste-proteinas" type="number" min={rangoMacro.min} max={rangoMacro.max} step="0.01" required defaultValue={pendiente.proteinas} /></Field>
                <Field label="Carbohidratos" htmlFor="ajuste-carbohidratos"><input id="ajuste-carbohidratos" name="ajuste-carbohidratos" type="number" min={rangoMacro.min} max={rangoMacro.max} step="0.01" required defaultValue={pendiente.carbohidratos} /></Field>
                <Field label="Grasas" htmlFor="ajuste-grasas"><input id="ajuste-grasas" name="ajuste-grasas" type="number" min={rangoMacro.min} max={rangoMacro.max} step="0.01" required defaultValue={pendiente.grasas} /></Field>
              </div>
              <div className="actions end">
                <Button variant="secondary" type="button" onClick={() => setAjustar(false)}>Cancelar</Button>
                <Button type="submit" disabled={resolver.isPending}>Guardar ajuste</Button>
              </div>
            </form>
          ))}
        </Card>
      )}

      {modo === 'boxeador' && (
        <Card>
          <div className="card-head">
            <h3>Registrar consumo</h3>
          </div>
          <form noValidate onSubmit={registrarConsumo}>
            <Field label="Fecha" htmlFor="fecha-consumo">
              <input id="fecha-consumo" type="date" required max={hoyISO()} value={fechaConsumo} onChange={(event) => setFechaConsumo(event.target.value)} />
            </Field>
            <div className="field-row">
              <Field label="Calorías" htmlFor="calorias"><input id="calorias" type="number" min={rangoCalorias.min} max={rangoCalorias.max} step="0.01" required value={calorias} onChange={(event) => setCalorias(event.target.value)} /></Field>
              <Field label="Proteínas (g)" htmlFor="proteinas"><input id="proteinas" type="number" min={rangoMacro.min} max={rangoMacro.max} step="0.01" required value={proteinas} onChange={(event) => setProteinas(event.target.value)} /></Field>
              <Field label="Carbohidratos (g)" htmlFor="carbohidratos"><input id="carbohidratos" type="number" min={rangoMacro.min} max={rangoMacro.max} step="0.01" required value={carbohidratos} onChange={(event) => setCarbohidratos(event.target.value)} /></Field>
              <Field label="Grasas (g)" htmlFor="grasas"><input id="grasas" type="number" min={rangoMacro.min} max={rangoMacro.max} step="0.01" required value={grasas} onChange={(event) => setGrasas(event.target.value)} /></Field>
            </div>
            <Button type="submit" disabled={registrar.isPending}>{registrar.isPending ? 'Guardando…' : 'Registrar consumo'}</Button>
          </form>
        </Card>
      )}

      {referencia ? (
        <Card>
          <div className="card-head">
            <h3>Meta nutricional vigente</h3>
            <Tag tono="ok">Aprobada</Tag>
          </div>
          <div className="grid">
            {[
              { titulo: 'Calorías', consumido: datos.consumoDiario.caloriasConsumidas, objetivo: referencia.caloriasDiarias, progreso: datos.progreso?.calorias, unidad: 'kcal' },
              { titulo: 'Proteínas', consumido: datos.consumoDiario.proteinasConsumidas, objetivo: referencia.proteinas, progreso: datos.progreso?.proteinas, unidad: 'g' },
              { titulo: 'Carbohidratos', consumido: datos.consumoDiario.carbohidratosConsumidos, objetivo: referencia.carbohidratos, progreso: datos.progreso?.carbohidratos, unidad: 'g' },
              { titulo: 'Grasas', consumido: datos.consumoDiario.grasasConsumidas, objetivo: referencia.grasas, progreso: datos.progreso?.grasas, unidad: 'g' },
            ].map(({ titulo, consumido, objetivo, progreso, unidad }) => (
              <div className="stat" key={titulo}>
                <span className="lbl">{titulo}</span>
                <div className="val">{consumido}<span className="u">/ {objetivo} {unidad}</span></div>
                <div className="bar"><i style={{ width: `${Math.min(progreso?.porcentaje ?? 0, 100)}%` }} /></div>
                {progreso && <Tag tono={tonoEstado[progreso.estado]}>{etiquetaEstado[progreso.estado]}</Tag>}
              </div>
            ))}
          </div>
        </Card>
      ) : !pendiente && (
        <Empty
          titulo="Sin meta nutricional vigente"
          descripcion={modo === 'entrenador'
            ? 'El boxeador todavía no solicitó una meta nutricional.'
            : 'Calculá una meta para enviársela a tu entrenador.'}
        />
      )}

      {datos.entradas.length > 0 && (
        <Card>
          <div className="card-head"><h3>Consumos registrados hoy</h3></div>
          {datos.entradas.map((entrada) => (
            <div className="list-item" key={entrada.idRegistroConsumo}>
              <div className="l-main">
                <h4>{entrada.caloriasConsumidas} kcal</h4>
                <div className="mu">Proteínas {entrada.proteinasConsumidas} g · Carbohidratos {entrada.carbohidratosConsumidos} g · Grasas {entrada.grasasConsumidas} g</div>
              </div>
              <Tag tono="neutro">{entrada.fecha}</Tag>
            </div>
          ))}
        </Card>
      )}
    </>
  );
}
