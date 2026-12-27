import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18n } from '../../../core/i18n/i18n.service';
import { ProfileService } from '../../../core/services/profile.service';

@Component({
  selector: 'app-footer',
  imports: [RouterLink],
  templateUrl: './footer.html',
  styleUrl: './footer.scss',
})
export class Footer {
  protected readonly t = inject(I18n).t;
  protected readonly profile = inject(ProfileService).value;
  protected readonly year = new Date().getFullYear();
}
