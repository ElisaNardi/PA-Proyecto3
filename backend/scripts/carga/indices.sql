-- Postgres no indexa las claves foráneas por su cuenta. Se puede correr con la app andando y más de una vez.
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_boxeadores_entrenador ON boxeadores ("entrenadorId");
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_entrenamientos_boxeador ON entrenamientos ("boxeadorId", "fechaInicio");
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_rutinas_entrenamiento ON rutinas ("entrenamientoId");
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_ejercicios_rutina ON ejercicios ("rutinaId");
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_objetivos_entrenamiento ON objetivos ("entrenamientoId");
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_referencias_objetivo ON referencias_nutricionales ("objetivoId");
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_mediciones_boxeador_fecha ON mediciones_fisicas ("boxeadorId", fecha);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_consumos_boxeador_fecha ON registros_consumo ("boxeadorId", fecha);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_lesiones_boxeador ON lesiones ("boxeadorId");
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_cambios_lesion ON cambios_estado_lesion ("lesionId");
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_sugerencias_entrenador ON sugerencias ("entrenadorId");
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_sugerencias_boxeador ON sugerencias ("boxeadorId");
