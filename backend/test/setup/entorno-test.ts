// Variables de entorno de la app durante los tests e2e (se ejecuta en cada worker, antes de cargar los specs).
// El host y el puerto del contenedor los fija global-setup.ts en process.env (DB_HOST, DB_PORT).
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'secreto-solo-para-tests-e2e-0123456789abcdef';
process.env.DB_USERNAME = 'evobox_test';
process.env.DB_PASSWORD = 'evobox_test';
process.env.DB_NAME = 'evobox_test';
// Solo en test: crea las tablas a partir de las entidades (en la base desechable).
process.env.DB_SYNCHRONIZE = 'true';
// Los tests hacen muchos registros y logins: se sube el límite del throttler (sigue activo).
process.env.AUTH_THROTTLE_LIMIT = '100000';
process.env.FRONTEND_URL = 'http://localhost:5173';
