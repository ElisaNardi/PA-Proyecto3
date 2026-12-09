import { ArgumentsHost, BadRequestException, Logger } from '@nestjs/common';
import { QueryFailedError } from 'typeorm';

import { AppErrorCode, AppException } from '../exceptions';

import { AppExceptionFilter } from './app-exception.filter';

describe('AppExceptionFilter', () => {
    const filter = new AppExceptionFilter();
    let status: jest.Mock;
    let json: jest.Mock;
    let host: ArgumentsHost;
    let errorSpy: jest.SpyInstance;

    beforeEach(() => {
        json = jest.fn();
        status = jest.fn().mockReturnValue({ json });
        host = {
            switchToHttp: () => ({ getResponse: () => ({ status }) })
        } as unknown as ArgumentsHost;
        errorSpy = jest.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
        jest.spyOn(Logger.prototype, 'warn').mockImplementation(() => undefined);
    });

    afterEach(() => jest.restoreAllMocks());

    const queryError = (code: string) =>
        new QueryFailedError('SELECT secreto', [], Object.assign(new Error('detalle interno de la BD'), { code }));

    it.each([
        ['23505', 409],
        ['22001', 400],
        ['22003', 400],
        ['22P02', 400],
        ['22007', 400],
        ['22008', 400]
    ])('traduce QueryFailedError %s a %i sin filtrar detalles', (code, statusCode) => {
        filter.catch(queryError(code), host);

        expect(status).toHaveBeenCalledWith(statusCode);
        const body = json.mock.calls[0][0] as { message: string; statusCode: number };
        expect(body.statusCode).toBe(statusCode);
        expect(body.message).toEqual(expect.any(String));
        expect(body.message).not.toMatch(/detalle interno|secreto/);
    });

    it('QueryFailedError con código desconocido devuelve 500 genérico', () => {
        filter.catch(queryError('99999'), host);

        expect(status).toHaveBeenCalledWith(500);
        expect(json).toHaveBeenCalledWith({ message: 'Error interno del servidor', statusCode: 500 });
    });

    it('error genérico devuelve 500 con el mismo formato y lo loggea', () => {
        const error = new Error('boom interno');
        filter.catch(error, host);

        expect(status).toHaveBeenCalledWith(500);
        expect(json).toHaveBeenCalledWith({ message: 'Error interno del servidor', statusCode: 500 });
        expect(errorSpy).toHaveBeenCalledWith('boom interno', error.stack);
    });

    it('valor lanzado que no es Error devuelve 500', () => {
        filter.catch('algo', host);

        expect(status).toHaveBeenCalledWith(500);
        expect(json).toHaveBeenCalledWith({ message: 'Error interno del servidor', statusCode: 500 });
    });

    it('AppException mantiene su status y formato', () => {
        filter.catch(new AppException('no existe', AppErrorCode.NOT_FOUND), host);

        expect(status).toHaveBeenCalledWith(404);
        expect(json).toHaveBeenCalledWith({ message: 'no existe', statusCode: 404 });
    });

    it('HttpException une los mensajes de validación', () => {
        filter.catch(new BadRequestException(['a inválido', 'b inválido']), host);

        expect(status).toHaveBeenCalledWith(400);
        expect(json).toHaveBeenCalledWith({ message: 'a inválido; b inválido', statusCode: 400 });
    });
});
