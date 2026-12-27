import { Provider } from '@angular/core';
import { APP_BASE_HREF, LocationStrategy } from '@angular/common';
import { HttpInterceptorFn } from '@angular/common/http';
import { demoInterceptor } from '../app/core/demo/demo.interceptor';
import { DemoLocationStrategy } from '../app/core/demo/demo-location-strategy';

/** Versión sin servidor: la API se simula en memoria y las rutas van en el #. */
export const environment = {
  apiUrl: '/api/v1',
  demo: true,
  hosted: false,
};
export const extraInterceptors: HttpInterceptorFn[] = [demoInterceptor];
export const extraProviders: Provider[] = [
  { provide: APP_BASE_HREF, useValue: '' },
  { provide: LocationStrategy, useClass: DemoLocationStrategy },
];
