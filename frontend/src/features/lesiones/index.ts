// API pública de la feature: otras features importan solo desde acá.
export { ListaLesiones } from './components/ListaLesiones';
export { AdvertenciaLesionesActivas } from './components/AdvertenciaLesionesActivas';
export { useLesionesActivas } from './hooks/useLesiones';
export type { LesionResponse } from './api/lesiones.api';
export { agruparLesionesPorZona } from './utils/agrupar-lesiones';
