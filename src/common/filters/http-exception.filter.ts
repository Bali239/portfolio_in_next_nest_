import {
  ArgumentsHost,
  Catch,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { BaseExceptionFilter } from '@nestjs/core';

@Catch()
export class HttpExceptionFilter extends BaseExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const context = host.switchToHttp();
    const response = context.getResponse();

    if (!(exception instanceof HttpException)) {
      this.logger.error('Unhandled exception', exception);
      response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: 'Internal server error',
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        error: 'Internal Server Error',
      });
      return;
    }

    const status = exception.getStatus();
    const exceptionResponse = exception.getResponse();
    const message =
      typeof exceptionResponse === 'string'
        ? exceptionResponse
        : typeof exceptionResponse === 'object' &&
            'message' in exceptionResponse
          ? exceptionResponse.message
          : exception.message;

    response.status(status).json({
      success: false,
      message,
      statusCode: status,
      error:
        typeof exceptionResponse === 'object' &&
        'error' in exceptionResponse
          ? exceptionResponse.error
          : exception.name.replace(/Exception$/, ''),
    });
  }
}
