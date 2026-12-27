import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Access } from '../services/access.service';

export const authGuard: CanActivateFn = () => {
  const elsewhere = inject(Router).createUrlTree([environment.hosted ? '/home' : '/admin/login']);
  return inject(Access)
    .allowed()
    .pipe(map((ok) => ok || elsewhere));
};
