import { EstadoSugerencia } from '../enums';
import { SugerenciaYaResueltaException } from '../exceptions';
import { SugerenciasFactory } from '../factories/sugerencias.factory';

const ENVIO = new Date('2026-12-01T10:00:00Z');
const RESOLUCION = new Date('2026-12-02T10:00:00Z');
const crear = () => SugerenciasFactory.crear({ entrenadorId: 3, boxeadorId: 7, texto: 'Más sombra' }, ENVIO);

describe('Sugerencia', () => {
    it('nace pendiente, con fecha de envío y sin resolución', () => {
        const sugerencia = crear();

        expect(sugerencia.getId()).toBeNull();
        expect(sugerencia.estaPendiente()).toBe(true);
        expect(sugerencia.getFechaEnvio()).toEqual(ENVIO);
        expect(sugerencia.getFechaResolucion()).toBeNull();
    });

    it.each([EstadoSugerencia.TOMADA_EN_CUENTA, EstadoSugerencia.NO_TOMADA_EN_CUENTA] as const)('se resuelve como %s y registra la fecha', (estado) => {
        const sugerencia = crear();
        sugerencia.resolver(estado, RESOLUCION);

        expect(sugerencia.getEstado()).toBe(estado);
        expect(sugerencia.getFechaResolucion()).toEqual(RESOLUCION);
    });

    it('no se puede resolver dos veces y conserva la primera decisión', () => {
        const sugerencia = crear();
        sugerencia.resolver(EstadoSugerencia.TOMADA_EN_CUENTA, RESOLUCION);

        expect(() => sugerencia.resolver(EstadoSugerencia.NO_TOMADA_EN_CUENTA)).toThrow(SugerenciaYaResueltaException);
        expect(sugerencia.getEstado()).toBe(EstadoSugerencia.TOMADA_EN_CUENTA);
    });
});
