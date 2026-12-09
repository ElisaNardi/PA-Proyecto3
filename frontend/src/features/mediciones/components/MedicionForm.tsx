import { useState } from 'react';
import { Field, Button, Card, ErrorFormulario } from '../../../shared/ui';
import type { CrearMedicionDTO, MedicionFisica } from '../types';
import { RANGOS_MEDICION } from '../utils/rangos-medicion';
import { useCrearMedicion } from '../hooks/useMediciones';
import { getApiErrorMessage } from '../../../core/api/errores';

interface MedicionFormProps {
  onSuccess?: () => void;
}

export function MedicionForm({ onSuccess }: MedicionFormProps) {
  const crearMedicion = useCrearMedicion();
  const [error, setError] = useState<string | null>(null);
  const [guardada, setGuardada] = useState<MedicionFisica | null>(null);
  const [form, setForm] = useState({
    peso: '',
    altura: '',
    porcentajeGrasa: '',
    envergadura: '',
    perimetros: {
      brazo: '',
      pecho: '',
      cintura: '',
      cadera: '',
      muslo: '',
      pantorrilla: '',
    },
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
    setError(null);
  };

  const handlePerimetroChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      perimetros: {
        ...prev.perimetros,
        [name]: value,
      },
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validaciones básicas
    if (!form.peso || !form.altura) {
      setError('El peso y la altura son obligatorios');
      return;
    }

    const payload: CrearMedicionDTO = {
      peso: parseFloat(form.peso),
      altura: parseFloat(form.altura),
      porcentajeGrasa: form.porcentajeGrasa ? parseFloat(form.porcentajeGrasa) : null,
      envergadura: form.envergadura ? parseFloat(form.envergadura) : null,
      perimetros: Object.entries(form.perimetros).some(([, v]) => v)
        ? {
            brazo: form.perimetros.brazo ? parseFloat(form.perimetros.brazo) : null,
            pecho: form.perimetros.pecho ? parseFloat(form.perimetros.pecho) : null,
            cintura: form.perimetros.cintura ? parseFloat(form.perimetros.cintura) : null,
            cadera: form.perimetros.cadera ? parseFloat(form.perimetros.cadera) : null,
            muslo: form.perimetros.muslo ? parseFloat(form.perimetros.muslo) : null,
            pantorrilla: form.perimetros.pantorrilla ? parseFloat(form.perimetros.pantorrilla) : null,
          }
        : null,
    };

    try {
      const medicionGuardada = await crearMedicion.mutateAsync(payload);
      setForm({
        peso: '',
        altura: '',
        porcentajeGrasa: '',
        envergadura: '',
            perimetros: {
          brazo: '',
          pecho: '',
          cintura: '',
          cadera: '',
          muslo: '',
          pantorrilla: '',
        },
      });
      setGuardada(medicionGuardada);
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  if (guardada) {
    return (
      <Card>
        <div className="form">
          <h3>Medición guardada</h3>
          <Field label="Categoría de peso" htmlFor="categoria-guardada" hint="Calculada por el sistema a partir de tu peso">
            <output id="categoria-guardada">{guardada.categoriaPeso}</output>
          </Field>
          <Button onClick={() => onSuccess?.()}>Aceptar</Button>
        </div>
      </Card>
    );
  }

  return (
    <Card>
      <form onSubmit={handleSubmit} className="form">
        <h3>Registrar nueva medición</h3>

        <ErrorFormulario mensaje={error} />

        <Field label="Peso (kg)" htmlFor="peso" error={!form.peso ? 'Requerido' : undefined}>
          <input
            id="peso"
            type="number"
            name="peso"
            value={form.peso}
            onChange={handleInputChange}
            placeholder="70.5"
            step="0.01"
            min={RANGOS_MEDICION.peso.min}
            max={RANGOS_MEDICION.peso.max}
            required
          />
        </Field>

        <Field label="Altura (cm)" htmlFor="altura" error={!form.altura ? 'Requerido' : undefined}>
          <input
            id="altura"
            type="number"
            name="altura"
            value={form.altura}
            onChange={handleInputChange}
            placeholder="180"
            step="0.01"
            min={RANGOS_MEDICION.altura.min}
            max={RANGOS_MEDICION.altura.max}
            required
          />
        </Field>

        <Field label="Porcentaje de grasa (%)" htmlFor="porcentajeGrasa" hint="Opcional">
          <input
            id="porcentajeGrasa"
            type="number"
            name="porcentajeGrasa"
            value={form.porcentajeGrasa}
            onChange={handleInputChange}
            placeholder="15.5"
            step="0.01"
            min={RANGOS_MEDICION.porcentajeGrasa.min}
            max={RANGOS_MEDICION.porcentajeGrasa.max}
          />
        </Field>

        <Field label="Envergadura (cm)" htmlFor="envergadura" hint="Opcional">
          <input
            id="envergadura"
            type="number"
            name="envergadura"
            value={form.envergadura}
            onChange={handleInputChange}
            placeholder="185"
            step="0.01"
            min={RANGOS_MEDICION.envergadura.min}
            max={RANGOS_MEDICION.envergadura.max}
          />
        </Field>

        <p className="hint">
          La categoría de peso se calcula automáticamente a partir del peso al guardar.
        </p>

        <fieldset>
          <legend>Perímetros (Opcional)</legend>

          <Field label="Brazo (cm)" htmlFor="perimetros-brazo">
            <input
              id="perimetros-brazo"
              type="number"
              name="brazo"
              value={form.perimetros.brazo}
              onChange={handlePerimetroChange}
              step="0.01"
              min={RANGOS_MEDICION.perimetro.min}
              max={RANGOS_MEDICION.perimetro.max}
            />
          </Field>

          <Field label="Pecho (cm)" htmlFor="perimetros-pecho">
            <input
              id="perimetros-pecho"
              type="number"
              name="pecho"
              value={form.perimetros.pecho}
              onChange={handlePerimetroChange}
              step="0.01"
              min={RANGOS_MEDICION.perimetro.min}
              max={RANGOS_MEDICION.perimetro.max}
            />
          </Field>

          <Field label="Cintura (cm)" htmlFor="perimetros-cintura">
            <input
              id="perimetros-cintura"
              type="number"
              name="cintura"
              value={form.perimetros.cintura}
              onChange={handlePerimetroChange}
              step="0.01"
              min={RANGOS_MEDICION.perimetro.min}
              max={RANGOS_MEDICION.perimetro.max}
            />
          </Field>

          <Field label="Cadera (cm)" htmlFor="perimetros-cadera">
            <input
              id="perimetros-cadera"
              type="number"
              name="cadera"
              value={form.perimetros.cadera}
              onChange={handlePerimetroChange}
              step="0.01"
              min={RANGOS_MEDICION.perimetro.min}
              max={RANGOS_MEDICION.perimetro.max}
            />
          </Field>

          <Field label="Muslo (cm)" htmlFor="perimetros-muslo">
            <input
              id="perimetros-muslo"
              type="number"
              name="muslo"
              value={form.perimetros.muslo}
              onChange={handlePerimetroChange}
              step="0.01"
              min={RANGOS_MEDICION.perimetro.min}
              max={RANGOS_MEDICION.perimetro.max}
            />
          </Field>

          <Field label="Pantorrilla (cm)" htmlFor="perimetros-pantorrilla">
            <input
              id="perimetros-pantorrilla"
              type="number"
              name="pantorrilla"
              value={form.perimetros.pantorrilla}
              onChange={handlePerimetroChange}
              step="0.01"
              min={RANGOS_MEDICION.perimetro.min}
              max={RANGOS_MEDICION.perimetro.max}
            />
          </Field>
        </fieldset>

        <Button type="submit" disabled={crearMedicion.isPending}>
          {crearMedicion.isPending ? 'Guardando...' : 'Guardar Medición'}
        </Button>
      </form>
    </Card>
  );
}
