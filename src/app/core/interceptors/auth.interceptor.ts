import { inject } from '@angular/core';
import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { Router } from '@angular/router';
import { catchError, switchMap, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService } from '../services/auth.service';

/** Añade el token a las peticiones de la API y, si ha caducado, lo renueva y repite la petición una vez. */
export const authInterceptor: HttpInterceptorFn = (request, next) => {
  if (!request.url.startsWith(environment.apiUrl) || request.url.includes('/auth/'))
    return next(request);

  const auth = inject(AuthService);
  const router = inject(Router);
  const token = auth.accessToken();
  if (!token) return next(request);

  const withToken = (value: string) =>
    request.clone({ setHeaders: { Authorization: `Bearer ${value}` } });

  return next(withToken(token)).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status !== 401) return throwError(() => error);
      return auth.refresh().pipe(
        catchError(() => {
          router.navigate(['/admin/login']);
          return throwError(() => error);
        }),
        switchMap((fresh) => next(withToken(fresh))),
      );
    }),
  );
};
