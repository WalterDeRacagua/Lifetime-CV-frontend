import {
  Component,
  computed,
  inject,
  Injector,
  input,
  OnInit,
  ProviderToken,
  signal,
} from '@angular/core';
import { ConfirmationService, MessageService } from 'primeng/api';
import { Dialog } from 'primeng/dialog';
import { CrudService } from '../../../core/services/crud.service';
import { AnyContent, CrudConfig, FormValue } from './crud-config';
import { Editor } from './editor';

/** Pantalla de gestión común: lista, orden, alta, edición y borrado. La ruta indica qué contenido gestiona. */
@Component({
  selector: 'app-admin-crud',
  imports: [Dialog, Editor],
  templateUrl: './crud.html',
  styleUrl: './crud.scss',
})
export class Crud implements OnInit {
  // Llegan de `data` en la ruta (withComponentInputBinding)
  readonly service = input.required<ProviderToken<CrudService<AnyContent>>>();
  readonly config = input.required<CrudConfig<AnyContent>>();

  private readonly injector = inject(Injector);
  private readonly toast = inject(MessageService);
  private readonly confirm = inject(ConfirmationService);
  private readonly api = computed(() => this.injector.get(this.service()));

  protected readonly items = signal<AnyContent[] | null>(null);
  protected readonly failed = signal(false);
  protected readonly editing = signal<{ item: AnyContent | null } | null>(null);
  protected readonly saving = signal(false);

  ngOnInit(): void {
    this.load();
  }

  protected load(): void {
    this.failed.set(false);
    this.api()
      .list()
      .subscribe({ next: (items) => this.items.set(items), error: () => this.failed.set(true) });
  }

  protected save(data: FormValue): void {
    const item = this.editing()?.item ?? null;
    // Lo nuevo va al final de la lista
    const order = item
      ? {}
      : { order: Math.max(0, ...(this.items() ?? []).map((row) => row.order)) + 1 };
    this.saving.set(true);
    this.api()
      .save(item?.id ?? null, { ...data, ...order } as Partial<AnyContent>)
      .subscribe({
        next: () => {
          this.saving.set(false);
          this.editing.set(null);
          this.toast.add({ severity: 'success', summary: 'Guardado' });
          this.load();
        },
        error: () => {
          this.saving.set(false);
          this.fail('No se ha podido guardar. Revisa los datos e inténtalo de nuevo.');
        },
      });
  }

  protected remove(item: AnyContent): void {
    const name = this.config().name(item);
    this.confirm.confirm({
      header: `¿Eliminar «${name}»?`,
      message: 'Desaparecerá de la web y no se puede deshacer.',
      acceptLabel: 'Eliminar',
      rejectLabel: 'Cancelar',
      accept: () =>
        this.api()
          .remove(item.id)
          .subscribe({
            next: () => {
              this.toast.add({ severity: 'success', summary: 'Eliminado' });
              this.load();
            },
            error: () => this.fail('No se ha podido eliminar.'),
          }),
    });
  }

  protected move(index: number, step: 1 | -1): void {
    const items = [...(this.items() ?? [])];
    [items[index], items[index + step]] = [items[index + step], items[index]];
    this.items.set(items);
    this.api()
      .reorder(items.map(({ id }) => id))
      .subscribe({
        error: () => {
          this.fail('No se ha podido cambiar el orden.');
          this.load();
        },
      });
  }

  private fail(detail: string): void {
    this.toast.add({ severity: 'error', summary: 'Error', detail });
  }
}
