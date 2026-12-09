// IMPORTANTE: debe mantenerse sincronizado con el backend:
//   backend/src/modules/entrenamientos/application/dtos/sugerencia.dto.ts (EnviarSugerenciaDto.texto, @MaxLength)
export const LIMITES_SUGERENCIA = {
  textoMaxLength: 255,
} as const;
