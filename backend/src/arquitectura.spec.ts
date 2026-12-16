import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';

// Controla la regla central de la arquitectura: las dependencias van siempre hacia adentro
// (infrastructure -> application -> domain). Si alguien importa algo indebido, este test falla.

const RAIZ = __dirname;
type Capa = 'domain' | 'application' | 'infrastructure';

interface Importacion {
    archivo: string;
    capa: Capa | null;
    modulo: string;
    /** Capa del archivo importado, o null si es un paquete externo. */
    capaDestino: Capa | null;
    externo: boolean;
}

const normalizar = (ruta: string) => relative(RAIZ, ruta).split(sep).join('/');
const capaDe = (ruta: string) => (/(?:^|\/)(domain|application|infrastructure)(?:\/|$)/.exec(ruta)?.[1] ?? null) as Capa | null;

const archivos = readdirSync(RAIZ, { recursive: true, encoding: 'utf8' })
    .map((ruta) => join(RAIZ, ruta))
    .filter((ruta) => ruta.endsWith('.ts') && !ruta.endsWith('.spec.ts') && !normalizar(ruta).includes('/testing/'));

const importaciones: Importacion[] = archivos.flatMap((ruta) => {
    const codigo = readFileSync(ruta, 'utf8');
    return [...codigo.matchAll(/(?:\bfrom|\bimport|\brequire\(|\bimport\()\s*['"]([^'"]+)['"]/g)].map(([, modulo]) => {
        const externo = !modulo!.startsWith('.');
        const destino = externo ? null : normalizar(join(dirname(ruta), modulo!));
        return { archivo: normalizar(ruta), capa: capaDe(normalizar(ruta)), modulo: modulo!, capaDestino: destino ? capaDe(destino) : null, externo };
    });
});

const infracciones = (filtro: (i: Importacion) => boolean) => importaciones.filter(filtro).map((i) => `${i.archivo} -> ${i.modulo}`);

describe('Arquitectura por capas', () => {
    it('encuentra archivos en las tres capas (el test realmente está mirando algo)', () => {
        for (const capa of ['domain', 'application', 'infrastructure'] as const) {
            expect(importaciones.filter((i) => i.capa === capa).length).toBeGreaterThan(0);
        }
    });

    it('domain no importa paquetes externos (ni NestJS ni TypeORM)', () => {
        expect(infracciones((i) => i.capa === 'domain' && i.externo)).toEqual([]);
    });

    it('domain no importa application ni infrastructure', () => {
        expect(infracciones((i) => i.capa === 'domain' && (i.capaDestino === 'application' || i.capaDestino === 'infrastructure'))).toEqual([]);
    });

    it('application no importa infrastructure', () => {
        expect(infracciones((i) => i.capa === 'application' && i.capaDestino === 'infrastructure')).toEqual([]);
    });

    it('application no importa TypeORM, JWT ni bcrypt', () => {
        expect(infracciones((i) => i.capa === 'application' && /^(typeorm|@nestjs\/(typeorm|jwt)|pg|bcrypt)(\/|$)/.test(i.modulo))).toEqual([]);
    });

    it('los controllers solo usan la fachada: no importan casos de uso, puertos ni persistencia', () => {
        expect(infracciones((i) => i.archivo.endsWith('.controller.ts') && /use-cases|\/ports|persistence|repositor/.test(i.modulo))).toEqual([]);
    });
});
