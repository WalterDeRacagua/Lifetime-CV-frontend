import { Provider } from '@angular/core';
import { HttpInterceptorFn } from '@angular/common/http';

export const environment = {
  apiUrl: 'http://localhost:3000/api/v1',
  demo: false,
  hosted: false,
};
export const extraInterceptors: HttpInterceptorFn[] = [];
export const extraProviders: Provider[] = [];
