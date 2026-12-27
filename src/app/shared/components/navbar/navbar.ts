import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { I18n } from '../../../core/i18n/i18n.service';
import { LANGUAGES } from '../../../core/models/content.model';
import { Access } from '../../../core/services/access.service';
import { ProfileService } from '../../../core/services/profile.service';
import { ThemeService } from '../../../core/services/theme.service';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './navbar.html',
  styleUrl: './navbar.scss',
  host: { '(document:keydown.escape)': 'open.set(false)' },
})
export class Navbar {
  protected readonly i18n = inject(I18n);
  protected readonly t = this.i18n.t;
  protected readonly theme = inject(ThemeService);
  protected readonly access = inject(Access);
  protected readonly profile = inject(ProfileService).value;
  protected readonly languages = LANGUAGES;
  protected readonly open = signal(false);
  /** El idioma se está eligiendo con ratón o dedo, no con el teclado */
  protected pointer = false;
  protected readonly links = ['experiences', 'projects', 'skills', 'contact'] as const;

  protected choose(select: HTMLSelectElement): void {
    this.i18n.use(select.value);
    // Con ratón, el recuadro de foco se quedaría marcado; con teclado hace falta para saber dónde estás
    if (this.pointer) select.blur();
  }
}
