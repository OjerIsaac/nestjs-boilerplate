import { CallHandler, ExecutionContext, Injectable, Logger, NestInterceptor } from '@nestjs/common';
import { Request, Response } from 'express';
import { finalize, map, Observable, tap } from 'rxjs';

export const IgnoredPropertyName = Symbol('IgnoredPropertyName');

@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<T, any> {
  private readonly logger = new Logger('HTTP');

  intercept(context: ExecutionContext, next: CallHandler<any>): Observable<any> {
    const request = context.switchToHttp().getRequest<Request>();
    const response = context.switchToHttp().getResponse<Response>();
    const { method, url, body, query, params } = request;

    if (url === '/api/v1/health') {
      return next.handle();
    }

    const ip = request.headers['x-forwarded-for']
      ? (request.headers['x-forwarded-for'] as string).split(',')[0].trim()
      : request.ip;

    const userAgent = request.headers['user-agent'] || 'Unknown';
    const now = Date.now();
    const requestId = `${now}-${Math.random().toString(36).substring(2, 9)}`;

    const requestLog: Record<string, any> = {
      requestId,
      timestamp: new Date().toISOString(),
      ip,
      method,
      url,
      userAgent,
    };

    if (query && Object.keys(query).length > 0) {
      requestLog.query = query;
    }

    if (params && Object.keys(params).length > 0) {
      requestLog.params = params;
    }

    if (method !== 'GET' && body && Object.keys(body).length > 0) {
      requestLog.body = this.sanitizeBody(body);
    }

    this.logger.log(`➡️  REQUEST: ${JSON.stringify(requestLog)}`);

    const isIgnored = context.getHandler()[IgnoredPropertyName];
    if (isIgnored) {
      return next.handle().pipe(
        finalize(() => {
          const duration = Date.now() - now;
          this.logger.log(
            `⬅️  RESPONSE: ${JSON.stringify({ requestId, statusCode: response.statusCode, duration: `${duration}ms` })}`
          );
        })
      );
    }

    return next.handle().pipe(
      map((responseData: any) => {
        if (responseData && responseData.status && responseData.info) {
          return responseData;
        }
        return {
          statusCode: responseData?.statusCode,
          data: responseData?.data,
          meta: responseData?.meta,
          message: responseData?.message,
        };
      }),
      tap(responseData => {
        const duration = Date.now() - now;
        const responseLog: Record<string, any> = {
          requestId,
          statusCode: response.statusCode,
          duration: `${duration}ms`,
        };

        if (responseData?.message) {
          responseLog.message = responseData.message;
        }

        if (responseData?.meta) {
          responseLog.meta = responseData.meta;
        }

        if (Array.isArray(responseData?.data)) {
          responseLog.dataCount = responseData.data.length;
        }

        this.logger.log(`⬅️  RESPONSE: ${JSON.stringify(responseLog)}`);
      }),
      finalize(() => {
        const duration = Date.now() - now;
        if (duration > 5000) {
          this.logger.warn(
            `⚠️  SLOW REQUEST: ${JSON.stringify({ requestId, method, url, duration: `${duration}ms` })}`
          );
        }
      })
    );
  }

  private sanitizeBody(body: Record<string, any>): Record<string, any> {
    const sensitiveFields = [
      'password',
      'token',
      'secret',
      'authorization',
      'apiKey',
      'creditCard',
      'cvv',
    ];
    const sanitized = { ...body };

    sensitiveFields.forEach(field => {
      if (sanitized[field]) {
        sanitized[field] = '***REDACTED***';
      }
    });

    return sanitized;
  }
}

export function TransformInterceptorIgnore() {
  return function transformInterceptorIgnore(
    _target: unknown,
    _propertyKey: string,
    descriptor: PropertyDescriptor
  ) {
    // eslint-disable-next-line no-param-reassign
    descriptor.value[IgnoredPropertyName] = true;
  };
}
