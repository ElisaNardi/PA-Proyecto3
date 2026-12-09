// IMPORTANTE: estos límites deben mantenerse sincronizados con los del backend:
//   - nombre y email: backend/src/modules/usuarios/domain/constants/usuario-limites.ts
//   - contraseña:     backend/src/modules/auth/application/dtos/registrar-usuario.dto.ts
//                     (mínimo 8 caracteres; máximo 72 BYTES, porque bcrypt ignora el resto)
// Si cambian allá, hay que actualizarlos acá (y viceversa).
export const LIMITES_USUARIO = {
  nombreMaxLength: 100,
  emailMaxLength: 100,
  passwordMinLength: 8,
  passwordMaxBytes: 72,
} as const;
