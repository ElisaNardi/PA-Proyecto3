import { ArgumentsHost, Catch, ExceptionFilter, HttpException, Logger } from "@nestjs/common";
import { Response } from "express";
import { QueryFailedError } from "typeorm";

import { AppException } from "../exceptions";

import { STATUS_BY_CODE } from "./status-by-code";

interface ErrorBody {
    message: string;
    statusCode: number;
}

const MENSAJE_ERROR_INTERNO = 'Error interno del servidor';

const ERRORES_POSTGRES: Record<string, ErrorBody> = {
    '23505': { statusCode: 409, message: 'Ya existe un registro con esos datos' },
    '22001': { statusCode: 400, message: 'Uno de los valores supera la longitud máxima permitida' },
    '22003': { statusCode: 400, message: 'Uno de los valores numéricos está fuera del rango permitido' },
    '22P02': { statusCode: 400, message: 'Uno de los valores tiene un formato inválido' },
    '22007': { statusCode: 400, message: 'Una de las fechas tiene un formato inválido' },
    '22008': { statusCode: 400, message: 'Una de las fechas está fuera del rango permitido' }
};

@Catch()
export class AppExceptionFilter implements ExceptionFilter {
    private readonly logger = new Logger(AppExceptionFilter.name);

    catch(exception: unknown, host: ArgumentsHost) {
        const response = host.switchToHttp().getResponse<Response>();
        const { statusCode, message } = this.traducir(exception);

        response.status(statusCode).json({ message, statusCode });
    }

    private traducir(exception: unknown): ErrorBody {
        if (exception instanceof AppException) {
            return {
                statusCode: STATUS_BY_CODE[exception.code] ?? 500,
                message: exception.message
            };
        }

        if (exception instanceof HttpException) {
            const statusCode = exception.getStatus();
            const body = exception.getResponse();
            const raw = typeof body === 'string' ? body : (body as { message?: string | string[] }).message;
            const message = Array.isArray(raw) ? raw.join('; ') : (raw ?? exception.message);
            if (statusCode >= 500) {
                this.logger.error(exception.message, exception.stack);
            }
            return { statusCode, message };
        }

        if (exception instanceof QueryFailedError) {
            const code = (exception.driverError as { code?: string } | undefined)?.code;
            const traducido = typeof code === 'string' ? ERRORES_POSTGRES[code] : undefined;
            if (traducido) {
                this.logger.warn(`QueryFailedError ${code ?? 'sin código'}: ${exception.message}`);
                return traducido;
            }
        }

        this.logger.error(
            exception instanceof Error ? exception.message : String(exception),
            exception instanceof Error ? exception.stack : undefined
        );
        return { statusCode: 500, message: MENSAJE_ERROR_INTERNO };
    }
}
