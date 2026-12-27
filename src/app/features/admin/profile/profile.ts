import { Component, inject, signal } from '@angular/core';
import { MessageService } from 'primeng/api';
import { Profile } from '../../../core/models/profile.model';
import { ProfileService } from '../../../core/services/profile.service';
import { State } from '../../../shared/components/state/state';
import { Field, FormValue } from '../crud/crud-config';
import { Editor } from '../crud/editor';

@Component({
  selector: 'app-admin-profile',
  imports: [Editor, State],
  template: `
    <h1>Perfil</h1>
    <app-state [of]="[profile]" />
    @if (profile.value(); as value) {
      <div class="panel">
        <app-editor
          [fields]="fields"
          [value]="value"
          [saving]="saving()"
          [cancellable]="false"
          (save)="save($event)"
        />
      </div>
    }
  `,
  styles: `
    h1 {
      margin-bottom: 22px;
    }
    .panel {
      padding: clamp(18px, 3vw, 34px);
    }
  `,
})
export class AdminProfile {
  protected readonly profile = inject(ProfileService);
  protected readonly saving = signal(false);
  private readonly toast = inject(MessageService);

  protected readonly fields: Field[] = [
    { key: 'fullName', label: 'Nombre completo', type: 'text', required: true },
    { key: 'headline', label: 'Titular', type: 'text', required: true, translatable: true },
    {
      key: 'intro',
      label: 'Presentación de la portada',
      type: 'textarea',
      required: true,
      translatable: true,
    },
    { key: 'about', label: 'Sobre mí', type: 'textarea', required: true, translatable: true },
    { key: 'email', label: 'Correo público', type: 'email', required: true },
    { key: 'location', label: 'Lugar', type: 'text' },
    { key: 'linkedinUrl', label: 'LinkedIn', type: 'url' },
    { key: 'githubUsername', label: 'Usuario de GitHub', type: 'text' },
    {
      key: 'availableForWork',
      label: 'Disponible para nuevos proyectos',
      type: 'checkbox',
      initial: true,
    },
  ];

  protected save(data: FormValue): void {
    this.saving.set(true);
    this.profile.save(data as Partial<Profile>).subscribe({
      next: () => {
        this.saving.set(false);
        this.profile.load();
        this.toast.add({ severity: 'success', summary: 'Perfil guardado' });
      },
      error: () => {
        this.saving.set(false);
        this.toast.add({
          severity: 'error',
          summary: 'Error',
          detail: 'No se ha podido guardar. Revisa los datos.',
        });
      },
    });
  }
}
