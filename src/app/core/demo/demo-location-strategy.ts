import { Injectable } from '@angular/core';
import { HashLocationStrategy } from '@angular/common';

/** Rutas como #projects o #admin-messages, sin barras, para alojarse en páginas que solo admiten un ancla simple. */
@Injectable()
export class DemoLocationStrategy extends HashLocationStrategy {
  override path(includeHash?: boolean): string {
    return '/' + super.path(includeHash).replace(/^\//, '').replace('-', '/');
  }

  override prepareExternalUrl(internal: string): string {
    return '#' + internal.replace(/^\//, '').replace('/', '-');
  }
}
