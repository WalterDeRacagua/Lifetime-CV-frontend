import { Provider } from '@angular/core';
import { HttpInterceptorFn } from '@angular/common/http';

export const environment = {
  // Misma dirección que la web. Si la API vive en otro dominio, pon aquí su URL completa
  apiUrl: '/api/v1',
  demo: false,
  hosted: false,
};
export const extraInterceptors: HttpInterceptorFn[] = [];
export const extraProviders: Provider[] = [];
