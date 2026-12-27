import { Provider } from '@angular/core';
import { HttpInterceptorFn } from '@angular/common/http';

export const environment = {
  // Misma dirección que la web. También vale un subdominio (https://api.midominio.com/api/v1),
  // pero no otro dominio: el navegador no enviaría la cookie de sesión
  apiUrl: '/api/v1',
  demo: false,
  hosted: false,
};
export const extraInterceptors: HttpInterceptorFn[] = [];
export const extraProviders: Provider[] = [];
