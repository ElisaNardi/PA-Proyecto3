import { useState, type FormEvent } from 'react';

import { getApiErrorMessage } from '../../../core/api';
import { Button, Card, ErrorFormulario, IconLink, useErrorFormulario, useToast } from '../../../shared/ui';
import { validarEmail } from '../../../shared/utils';

import { LIMITES_USUARIO } from '../../auth/utils/limites-auth';
import { useVincularBoxeador } from '../hooks/useBoxeadores';

export function VincularBoxeadorForm({ idEntrenador }: { idEntrenador: number }) {
  const [email, setEmail] = useState('');
  const vincular = useVincularBoxeador(idEntrenador);
  const { mostrar } = useToast();
  const { errorLocal, disparador, fijarError: setErrorLocal } = useErrorFormulario();

  const enviar = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const invalido = validarEmail(email, LIMITES_USUARIO.emailMaxLength);
    setErrorLocal(invalido);
    if (invalido) return;
    vincular.mutate(
      { email: email.trim() },
      {
        onSuccess: () => {
          mostrar('Boxeador vinculado', 'ok');
          setEmail('');
          setErrorLocal(null);
          vincular.reset();
        },
      },
    );
  };

  return (
    <Card style={{ marginBottom: 14 }}>
      <form noValidate className="actions" onSubmit={enviar} style={{ alignItems: 'flex-end' }}>
        <div className="field" style={{ flex: 1, marginBottom: 0, minWidth: 200 }}>
          <label htmlFor="vincular-email">Vincular boxeador por email</label>
          <input
            id="vincular-email"
            type="email"
            placeholder="boxeador@evobox.com"
            required
            maxLength={LIMITES_USUARIO.emailMaxLength}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <Button type="submit" variant="secondary" disabled={vincular.isPending}>
          <IconLink /> {vincular.isPending ? 'Vinculando…' : 'Vincular'}
        </Button>
      </form>
      {(errorLocal || vincular.isError) && (
        <div style={{ marginTop: 10 }}>
          <ErrorFormulario disparador={disparador} mensaje={errorLocal ?? getApiErrorMessage(vincular.error)} />
        </div>
      )}
    </Card>
  );
}
