import { Component, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { I18n } from './core/i18n/i18n.service';
import { AnalyticsService } from './core/services/analytics.service';
import { ProfileService } from './core/services/profile.service';
import { ThemeService } from './core/services/theme.service';
import { Footer } from './shared/components/footer/footer';
import { Navbar } from './shared/components/navbar/navbar';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Navbar, Footer],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  private readonly i18n = inject(I18n);
  protected readonly t = this.i18n.t;

  constructor() {
    inject(ThemeService);
    inject(ProfileService).load();
    const analytics = inject(AnalyticsService);
    inject(Router)
      .events.pipe(
        filter((event) => event instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(({ urlAfterRedirects }) =>
        analytics.track(urlAfterRedirects, this.i18n.language()),
      );
  }

  protected skip(main: HTMLElement): void {
    main.focus();
  }
}
