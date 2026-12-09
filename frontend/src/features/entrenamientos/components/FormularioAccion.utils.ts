// Un campo numérico vacío representa null. Un cero ingresado representa 0.
export function numeroOpcional(datos: FormData, nombre: string): number | null {
  const texto = String(datos.get(nombre) ?? '').trim();
  return texto === '' ? null : Number(texto);
}
