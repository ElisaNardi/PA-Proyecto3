import { useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router';

import { inicioDeRol, useAuth } from '../../../core/auth';
import { Button, ErrorFormulario, Field, useErrorFormulario } from '../../../shared/ui';
import { validarEmail } from '../../../shared/utils';

import { AuthLayout } from '../components/AuthLayout';
import { mensajeErrorLogin, useLogin } from '../hooks/useLogin';
import { LIMITES_USUARIO } from '../utils/limites-auth';

/** Estado que deja el registro cuando la cuenta se creó pero el login automático falló. */
interface EstadoLogin {
  aviso?: string;
  email?: string;
}

export default function LoginPage() {
  const { iniciarSesion } = useAuth();
  const navigate = useNavigate();
  const estado = (useLocation().state ?? {}) as EstadoLogin;
  const loginMutation = useLogin();

  const [email, setEmail] = useState(estado.email ?? '');
  const [password, setPassword] = useState('');
  const { errorLocal, disparador, fijarError: setErrorLocal } = useErrorFormulario();

  const enviar = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // Sin límite de largo ni de bytes en la contraseña: no se bloquea a quien tiene una anterior a esas reglas.
    const invalido = validarEmail(email, LIMITES_USUARIO.emailMaxLength) ?? (password === '' ? 'La contraseña no puede quedar en blanco' : null);
    setErrorLocal(invalido);
    if (invalido) return;
    loginMutation.mutate(
      { email, password },
      {
        onSuccess: (sesion) => {
          iniciarSesion(sesion);
          navigate(inicioDeRol(sesion.usuario.rol), { replace: true });
        },
      },
    );
  };

  const procesando = loginMutation.isPending;

  return (
    <AuthLayout modo="login">
      {estado.aviso && !loginMutation.isError && !errorLocal && (
        <p className="hint" role="status" style={{ marginBottom: 14, color: 'var(--ok)' }}>
          {estado.aviso}
        </p>
      )}
      <ErrorFormulario disparador={disparador} mensaje={errorLocal ?? (loginMutation.isError ? mensajeErrorLogin(loginMutation.error) : null)} />
      <form noValidate onSubmit={enviar}>
        <Field label="Email" htmlFor="login-email">
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            placeholder="tu@email.com"
            required
            maxLength={LIMITES_USUARIO.emailMaxLength}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </Field>
        <Field label="Contraseña" htmlFor="login-password">
          <input
            id="login-password"
            type="password"
            autoComplete="current-password"
            placeholder="••••••••"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </Field>
        <Button type="submit" block disabled={procesando}>
          {procesando ? 'Ingresando…' : 'Ingresar'}
        </Button>
      </form>
    </AuthLayout>
  );
}
