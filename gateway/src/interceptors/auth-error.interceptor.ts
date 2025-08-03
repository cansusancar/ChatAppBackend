import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
  UnauthorizedException,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

@Injectable()
export class AuthErrorInterceptor implements NestInterceptor {
  private readonly logger = new Logger(AuthErrorInterceptor.name);

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    return next.handle().pipe(
      catchError((error) => {
        const request = context.switchToHttp().getRequest();
        const { method, url } = request;

        if (error instanceof UnauthorizedException) {
          this.logger.warn(`Auth error on ${method} ${url}: ${error.message}`);
          return throwError(() => error);
        }

        if (error.code === 'ECONNREFUSED' || error.code === 'ENOTFOUND') {
          this.logger.error(`Backend connection error on ${method} ${url}:`, {
            error: error.message,
            code: error.code,
            backendUrl: error.config?.url,
          });

          return throwError(
            () =>
              new HttpException(
                {
                  message: 'Backend service is unavailable',
                  error: 'SERVICE_UNAVAILABLE',
                  statusCode: HttpStatus.SERVICE_UNAVAILABLE,
                },
                HttpStatus.SERVICE_UNAVAILABLE,
              ),
          );
        }

        if (error.response) {
          this.logger.error(`HTTP error on ${method} ${url}:`, {
            status: error.response.status,
            statusText: error.response.statusText,
            data: error.response.data,
            backendUrl: error.config?.url,
          });

          return throwError(
            () =>
              new HttpException(
                {
                  message:
                    error.response.data?.message || 'Backend request failed',
                  error: error.response.data?.error || 'HTTP_ERROR',
                  statusCode: error.response.status,
                },
                error.response.status,
              ),
          );
        }

        this.logger.error(`Unexpected error on ${method} ${url}:`, error);

        return throwError(
          () =>
            new HttpException(
              {
                message: 'Internal server error',
                error: 'INTERNAL_ERROR',
                statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
              },
              HttpStatus.INTERNAL_SERVER_ERROR,
            ),
        );
      }),
    );
  }
}
