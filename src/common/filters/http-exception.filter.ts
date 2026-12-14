import {
  ArgumentsHost,
  Catch,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { BaseExceptionFilter } from '@nestjs/core';
import { Request, Response } from 'express';
import { RequestWithId } from '../middleware/request-id.middleware';

@Catch()
export class HttpExceptionFilter extends BaseExceptionFilter {
  private readonly logger = new Logger('Exception');

  catch(exception: unknown, host: ArgumentsHost): void {
    const context = host.switchToHttp();
    const request = context.getRequest<RequestWithId>();
    const response = context.getResponse<Response>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const responseBody = exception.getResponse();

      if (typeof responseBody === 'string') {
        message = responseBody;
      } else if (
        responseBody &&
        typeof responseBody === 'object' &&
        'message' in responseBody
      ) {
        message = Array.isArray(responseBody.message)
          ? responseBody.message.join(', ')
          : String(responseBody.message);
      }
    }

    const requestId = request.requestId ?? 'unknown';
    const errorName =
      exception instanceof Error ? exception.name : 'UnknownException';

    if (status >= HttpStatus.INTERNAL_SERVER_ERROR) {
      this.logger.error({
        event: 'exception.unexpected',
        requestId,
        errorName,
        message: exception instanceof Error ? exception.message : message,
        path: (request as Request).originalUrl,
        stack: exception instanceof Error ? exception.stack : undefined,
      });
    } else {
      this.logger.warn({
        event: 'exception.handled',
        requestId,
        statusCode: status,
        path: (request as Request).originalUrl,
        message,
      });
    }

    response.status(status).json({
      statusCode: status,
      error: HttpExceptionFilter.statusText(status),
      message,
      requestId,
      timestamp: new Date().toISOString(),
      path: request.originalUrl,
    });
  }

  private static statusText(status: number): string {
    return Object.entries(HttpStatus).find(([, value]) => value === status)?.[0]
      ?.replace(/([A-Z])/g, ' $1')
      .trim() ?? 'Error';
  }
}
