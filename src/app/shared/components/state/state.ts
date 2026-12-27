import { Component, computed, inject, input, OnInit } from '@angular/core';
import { I18n } from '../../../core/i18n/i18n.service';
import { Loadable } from '../../../core/services/loadable';

/** Pide los datos que necesita una página y muestra la espera o el error mientras no están. */
@Component({
  selector: 'app-state',
  template: `
    @if (failed()) {
      <div class="panel" role="alert">
        <p>{{ t().common.error }}</p>
        <button class="btn" (click)="load()">{{ t().common.retry }}</button>
      </div>
    } @else if (!ready()) {
      <p class="wait" role="status">{{ t().common.loading }}…</p>
    }
  `,
  styles: `
    :host(:empty) {
      display: none;
    }
    div {
      display: grid;
      justify-items: start;
      gap: 16px;
      padding: 28px;
    }
    .wait {
      color: var(--soft);
      animation: show 0.3s 0.4s backwards;
    }
    @keyframes show {
      from {
        opacity: 0;
      }
    }
  `,
})
export class State implements OnInit {
  readonly of = input.required<Loadable<unknown>[]>();
  protected readonly t = inject(I18n).t;
  protected readonly ready = computed(() => this.of().every((item) => item.value() !== null));
  protected readonly failed = computed(() => this.of().some((item) => item.failed()));

  ngOnInit(): void {
    this.load();
  }

  protected load(): void {
    this.of().forEach((item) => item.load());
  }
}
