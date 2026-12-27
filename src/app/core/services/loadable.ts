import { signal, Signal } from '@angular/core';
import { Observable } from 'rxjs';

/** Dato de la API que se pide una sola vez y se comparte entre páginas. */
export abstract class Loadable<T> {
  private readonly state = signal<T | null>(null);
  private readonly error = signal(false);
  private pending = false;

  readonly value: Signal<T | null> = this.state.asReadonly();
  readonly failed: Signal<boolean> = this.error.asReadonly();

  protected abstract fetch(): Observable<T>;

  load(): void {
    if (this.pending || this.state() !== null) return;
    this.pending = true;
    this.error.set(false);
    this.fetch().subscribe({
      next: (value) => {
        this.state.set(value);
        this.pending = false;
      },
      error: () => {
        this.error.set(true);
        this.pending = false;
      },
    });
  }

  /** Tras un cambio en el panel, la parte pública vuelve a pedir el dato. */
  invalidate(): void {
    this.state.set(null);
  }
}
