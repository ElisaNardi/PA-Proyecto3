import { useEffect, useRef } from 'react';

interface ErrorFormularioProps {
  mensaje: string | null;
  /**
   * Cambia cada vez que el formulario vuelve a fallar (ver useErrorFormulario): permite volver a hacer scroll
   * aunque el mensaje sea exactamente el mismo que la vez anterior.
   */
  disparador?: number;
}

/**
 * Mensaje de error de un formulario completo (no de un campo).
 * Al aparecer (o al repetirse el fallo) hace scroll suave hasta el mensaje, centrado, y le da foco:
 * en formularios largos el botón de guardar queda lejos del mensaje y, si no, el error pasaría inadvertido.
 */
export function ErrorFormulario({ mensaje, disparador }: ErrorFormularioProps) {
  const ref = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const elemento = ref.current;
    if (!mensaje || !elemento) return;
    const reducir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    elemento.scrollIntoView({ behavior: reducir ? 'auto' : 'smooth', block: 'center' });
    // preventScroll: el foco no debe interrumpir el scroll suave.
    elemento.focus({ preventScroll: true });
  }, [mensaje, disparador]);

  if (!mensaje) return null;
  return (
    <p ref={ref} tabIndex={-1} className="error-text" role="alert" style={{ marginBottom: 14, outline: 'none' }}>
      {mensaje}
    </p>
  );
}
