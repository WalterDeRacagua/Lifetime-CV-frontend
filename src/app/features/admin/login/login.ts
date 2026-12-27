import { Component, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { environment } from '../../../../environments/environment';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  protected readonly demo = environment.demo;
  protected readonly error = signal('');
  protected readonly loading = signal(false);
  protected readonly form = inject(NonNullableFormBuilder).group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected submit(): void {
    if (!this.demo && this.form.invalid) {
      this.error.set('Escribe tu correo y tu contraseña.');
      return;
    }
    const { email, password } = this.form.getRawValue();
    this.error.set('');
    this.loading.set(true);
    this.auth.login(email, password).subscribe({
      next: () => this.router.navigate(['/admin']),
      error: ({ status }: HttpErrorResponse) => {
        this.loading.set(false);
        this.error.set(
          status === 401 || status === 400
            ? 'El correo o la contraseña no son correctos.'
            : status === 429
              ? 'Demasiados intentos. Prueba dentro de 15 minutos.'
              : 'No hay conexión con el servidor. Comprueba que la API está en marcha.',
        );
      },
    });
  }
}
