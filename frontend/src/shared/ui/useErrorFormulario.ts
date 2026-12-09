import { useCallback, useState } from 'react';

/**
 * Error de validación previo al envío de un formulario. `fijarError(mensaje)` lo muestra y, cada vez que se
 * llama con un mensaje, incrementa `disparador` para que ErrorFormulario vuelva a hacer scroll hasta él
 * (también cuando el mensaje es igual al anterior). `fijarError(null)` lo limpia.
 */
export function useErrorFormulario() {
  const [estado, setEstado] = useState<{ mensaje: string | null; disparador: number }>({ mensaje: null, disparador: 0 });
  const fijarError = useCallback((mensaje: string | null) => {
    setEstado((anterior) => ({ mensaje, disparador: mensaje ? anterior.disparador + 1 : anterior.disparador }));
  }, []);
  return { errorLocal: estado.mensaje, disparador: estado.disparador, fijarError };
}
