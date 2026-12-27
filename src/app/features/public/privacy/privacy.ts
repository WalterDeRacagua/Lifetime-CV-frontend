import { Component, computed, inject } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { I18n } from '../../../core/i18n/i18n.service';
import { ProfileService } from '../../../core/services/profile.service';

/** Cámbiala cada vez que cambie lo que la web guarda o envía. */
const REVIEWED = new Date(2026, 11, 27);

/** Cuenta lo que hace cada versión: la alojada en Claude no tiene formulario, visitas ni sesión. */
@Component({
  selector: 'app-privacy',
  templateUrl: './privacy.html',
  styleUrl: './privacy.scss',
})
export class Privacy {
  private readonly i18n = inject(I18n);
  protected readonly t = this.i18n.t;
  protected readonly profile = inject(ProfileService).value;
  protected readonly reviewed = computed(() =>
    REVIEWED.toLocaleDateString(this.i18n.language(), { dateStyle: 'long' }),
  );
  protected readonly sections = computed(() => {
    const { who, write, writeHosted, visits, host, browser, browserServer, rights } =
      this.t().privacy;
    const sections = environment.hosted
      ? [who, writeHosted, host, browser, rights]
      : [who, write, visits, { ...browser, text: [...browser.text, browserServer] }, rights];
    // {name}, {email} y {aepd} van sueltos para poder pintar los dos últimos como enlaces
    return sections.map(({ title, text }) => ({
      title,
      text: text.map((line) => line.split(/(\{\w+\})/)),
    }));
  });
}
