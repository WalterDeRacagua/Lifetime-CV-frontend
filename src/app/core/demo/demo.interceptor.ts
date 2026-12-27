import { HttpErrorResponse, HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { delay, of, throwError } from 'rxjs';
import { answer } from './memory-api';

/** API en memoria: atiende las peticiones sin salir del navegador. */
export const demoInterceptor: HttpInterceptorFn = (request, next) => {
  const [, path] = request.url.split('/api/v1/');
  if (path === undefined) return next(request);
  const data = answer(request.method, path, (request.body ?? {}) as Record<string, unknown>);
  if (data === undefined) {
    return throwError(() => new HttpErrorResponse({ status: 404, url: request.url }));
  }
  return of(new HttpResponse({ status: 200, body: { data: structuredClone(data) } })).pipe(
    delay(60),
  );
};
