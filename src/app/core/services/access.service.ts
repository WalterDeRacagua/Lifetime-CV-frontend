import { computed, inject, Injectable, Injector } from '@angular/core';
import { from, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Publisher } from '../hosted/publisher';
import { AuthService } from './auth.service';

/** Quién puede entrar al panel: con sesión en la API o, en la versión alojada, el propietario de la página. */
@Injectable({ providedIn: 'root' })
export class Access {
  private readonly auth = inject(AuthService);
  private readonly publisher = environment.hosted ? inject(Injector).get(Publisher) : null;

  readonly showEntry = computed(() => this.publisher?.isOwner() ?? true);
  readonly entry = computed(() =>
    this.publisher || this.auth.hasSession() ? '/admin' : '/admin/login',
  );

  allowed(): Observable<boolean> {
    return this.publisher ? from(this.publisher.checked) : this.auth.isAuthenticated();
  }
}
