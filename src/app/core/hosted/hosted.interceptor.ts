import { inject } from '@angular/core';
import { HttpInterceptorFn } from '@angular/common/http';
import { finalize } from 'rxjs';
import { demoInterceptor } from '../demo/demo.interceptor';
import { Publisher } from './publisher';

/** La API en memoria, avisando de cada cambio para poder publicarlo. */
export const hostedInterceptor: HttpInterceptorFn = (request, next) => {
  const publisher = inject(Publisher);
  const response = demoInterceptor(request, next);
  return request.method === 'GET' ? response : response.pipe(finalize(() => publisher.changed()));
};
