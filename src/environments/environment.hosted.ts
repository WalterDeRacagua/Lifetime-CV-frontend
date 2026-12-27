import { Provider } from '@angular/core';
import { APP_BASE_HREF, LocationStrategy } from '@angular/common';
import { HttpInterceptorFn } from '@angular/common/http';
import { DemoLocationStrategy } from '../app/core/demo/demo-location-strategy';
import { hostedInterceptor } from '../app/core/hosted/hosted.interceptor';

/** Un solo archivo alojado en Claude: se edita desde el panel y solo puede hacerlo su propietario. */
export const environment = {
  apiUrl: '/api/v1',
  demo: false,
  hosted: true,
};
export const extraInterceptors: HttpInterceptorFn[] = [hostedInterceptor];
export const extraProviders: Provider[] = [
  { provide: APP_BASE_HREF, useValue: '' },
  { provide: LocationStrategy, useClass: DemoLocationStrategy },
];
