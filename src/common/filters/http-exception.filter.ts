// filters/validation-exception.filter.ts
import {
    ExceptionFilter,
    Catch,
    ArgumentsHost,
    BadRequestException,
} from '@nestjs/common';
import { Response } from 'express';

@Catch(BadRequestException)
export class ValidationExceptionFilter implements ExceptionFilter {
    catch(exception: BadRequestException, host: ArgumentsHost) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse<Response>();

        const exceptionResponse = exception.getResponse();
        let message: string | string[] = 'Invalid parameters';

        if (
            typeof exceptionResponse === 'object' &&
            exceptionResponse !== null &&
            'message' in exceptionResponse
        ) {
            message = (exceptionResponse as any).message;
        }

        response.status(400).json({
            error: 'InvalidParameters',
            message: Array.isArray(message) ? message.join(', ') : message,
        });
    }
}
