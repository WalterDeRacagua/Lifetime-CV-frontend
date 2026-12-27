import { Component, computed, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { environment } from '../../../../environments/environment';
import { I18n } from '../../../core/i18n/i18n.service';
import { ContactService } from '../../../core/services/contact.service';
import { ProfileService } from '../../../core/services/profile.service';
import { tabStorage } from '../../../core/services/storage';

const DRAFT_KEY = 'lcv-contact-draft';
type Status = 'idle' | 'sending' | 'sent' | 'failed' | 'limited';

@Component({
  selector: 'app-contact',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './contact.html',
  styleUrl: './contact.scss',
})
export class Contact {
  protected readonly t = inject(I18n).t;
  protected readonly profile = inject(ProfileService).value;
  /** Sin servidor no hay quien reciba el formulario: quedan los enlaces directos */
  protected readonly hosted = environment.hosted;
  protected readonly status = signal<Status>('idle');
  protected readonly fields = ['name', 'email', 'subject', 'message'] as const;
  protected readonly privacy = computed(() =>
    this.t().contact.privacy.replace('{name}', this.profile()?.fullName ?? ''),
  );
  private readonly contact = inject(ContactService);
  private readonly fb = inject(NonNullableFormBuilder);

  protected readonly form = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(120)]],
    email: ['', [Validators.required, Validators.email]],
    subject: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(200)]],
    message: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(5000)]],
  });

  protected readonly feedback = computed(() => {
    const { sent, sentDemo, failed, limited } = this.t().contact;
    return { sent: environment.demo ? sentDemo : sent, failed, limited }[
      this.status() as 'sent' | 'failed' | 'limited'
    ];
  });

  constructor() {
    this.restoreDraft();
    // Lo escrito sobrevive a una recarga o a un cambio de página, y se borra al cerrar la pestaña
    this.form.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe((value) => tabStorage.set(DRAFT_KEY, JSON.stringify(value)));
  }

  protected error(name: (typeof this.fields)[number]): string {
    const control = this.form.controls[name];
    if (!control.touched || !control.errors) return '';
    const { required, invalidEmail, min } = this.t().contact;
    if (control.errors['required']) return required;
    if (control.errors['email']) return invalidEmail;
    const limit = control.errors['minlength'];
    return limit ? min.replace('{n}', limit.requiredLength) : '';
  }

  protected submit(): void {
    if (this.status() === 'sending') return;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      const first = this.fields.find((name) => this.form.controls[name].invalid);
      document.getElementById(`contact-${first}`)?.focus();
      return;
    }
    this.status.set('sending');
    this.contact.send(this.form.getRawValue()).subscribe({
      next: () => {
        this.status.set('sent');
        this.form.reset();
        tabStorage.set(DRAFT_KEY, null);
      },
      error: (error: HttpErrorResponse) =>
        this.status.set(error.status === 429 ? 'limited' : 'failed'),
    });
  }

  private restoreDraft(): void {
    try {
      this.form.patchValue(JSON.parse(tabStorage.get(DRAFT_KEY) ?? '{}'));
    } catch {
      tabStorage.set(DRAFT_KEY, null);
    }
  }
}
