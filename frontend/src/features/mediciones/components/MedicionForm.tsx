import { useState } from 'react';
import { Field, Button, Card, ErrorFormulario } from '../../../shared/ui';
import { CategoriaPeso } from '../../../core/types/enums';
import type { CrearMedicionDTO } from '../types';
import { useCrearMedicion } from '../hooks/useMediciones';
import { getApiErrorMessage } from '../../../core/api/errores';

interface MedicionFormProps {
  onSuccess?: () => void;
}

export function MedicionForm({ onSuccess }: MedicionFormProps) {
  const crearMedicion = useCrearMedicion();
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    peso: '',
    altura: '',
    porcentajeGrasa: '',
    envergadura: '',
    categoriaPeso: CategoriaPeso.MINIMO,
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
      categoriaPeso: form.categoriaPeso as CategoriaPeso,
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
      await crearMedicion.mutateAsync(payload);
      setForm({
        peso: '',
        altura: '',
        porcentajeGrasa: '',
        envergadura: '',
        categoriaPeso: CategoriaPeso.MINIMO,
        perimetros: {
          brazo: '',
          pecho: '',
          cintura: '',
          cadera: '',
          muslo: '',
          pantorrilla: '',
        },
      });
      onSuccess?.();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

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
            step="0.1"
            min="0"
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
            step="0.1"
            min="0"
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
            step="0.1"
            min="0"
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
            step="0.1"
            min="0"
          />
        </Field>

        <Field label="Categoría de peso" htmlFor="categoriaPeso">
          <select
            id="categoriaPeso"
            name="categoriaPeso"
            value={form.categoriaPeso}
            onChange={handleInputChange}
          >
            {Object.values(CategoriaPeso).map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </Field>

        <fieldset>
          <legend>Perímetros (Opcional)</legend>

          <Field label="Brazo (cm)" htmlFor="perimetros-brazo">
            <input
              id="perimetros-brazo"
              type="number"
              name="brazo"
              value={form.perimetros.brazo}
              onChange={handlePerimetroChange}
              step="0.1"
              min="0"
            />
          </Field>

          <Field label="Pecho (cm)" htmlFor="perimetros-pecho">
            <input
              id="perimetros-pecho"
              type="number"
              name="pecho"
              value={form.perimetros.pecho}
              onChange={handlePerimetroChange}
              step="0.1"
              min="0"
            />
          </Field>

          <Field label="Cintura (cm)" htmlFor="perimetros-cintura">
            <input
              id="perimetros-cintura"
              type="number"
              name="cintura"
              value={form.perimetros.cintura}
              onChange={handlePerimetroChange}
              step="0.1"
              min="0"
            />
          </Field>

          <Field label="Cadera (cm)" htmlFor="perimetros-cadera">
            <input
              id="perimetros-cadera"
              type="number"
              name="cadera"
              value={form.perimetros.cadera}
              onChange={handlePerimetroChange}
              step="0.1"
              min="0"
            />
          </Field>

          <Field label="Muslo (cm)" htmlFor="perimetros-muslo">
            <input
              id="perimetros-muslo"
              type="number"
              name="muslo"
              value={form.perimetros.muslo}
              onChange={handlePerimetroChange}
              step="0.1"
              min="0"
            />
          </Field>

          <Field label="Pantorrilla (cm)" htmlFor="perimetros-pantorrilla">
            <input
              id="perimetros-pantorrilla"
              type="number"
              name="pantorrilla"
              value={form.perimetros.pantorrilla}
              onChange={handlePerimetroChange}
              step="0.1"
              min="0"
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
