import { Component, inject, signal } from '@angular/core';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ContactMessage } from '../../../core/models/contact-message.model';
import { ContactService } from '../../../core/services/contact.service';

@Component({
  selector: 'app-admin-messages',
  templateUrl: './messages.html',
  styleUrl: './messages.scss',
})
export class AdminMessages {
  protected readonly messages = signal<ContactMessage[] | null>(null);
  protected readonly failed = signal(false);
  protected readonly openId = signal<number | null>(null);
  private readonly contact = inject(ContactService);
  private readonly toast = inject(MessageService);
  private readonly confirm = inject(ConfirmationService);

  constructor() {
    this.load();
  }

  protected load(): void {
    this.failed.set(false);
    this.contact.list().subscribe({
      next: (messages) => this.messages.set(messages),
      error: () => this.failed.set(true),
    });
  }

  protected toggle(message: ContactMessage): void {
    const opening = this.openId() !== message.id;
    this.openId.set(opening ? message.id : null);
    if (opening && !message.isRead) this.setRead(message, true);
  }

  protected markUnread(message: ContactMessage): void {
    this.openId.set(null);
    this.setRead(message, false);
  }

  protected remove(message: ContactMessage): void {
    this.confirm.confirm({
      header: `¿Eliminar el mensaje de ${message.name}?`,
      message: 'No se puede deshacer.',
      acceptLabel: 'Eliminar',
      rejectLabel: 'Cancelar',
      accept: () =>
        this.contact.remove(message.id).subscribe({
          next: () =>
            this.messages.update((list) => list?.filter(({ id }) => id !== message.id) ?? null),
          error: () => this.fail(),
        }),
    });
  }

  protected reply({ email, subject }: ContactMessage): string {
    return `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(`Re: ${subject}`)}`;
  }

  protected date(value: string): string {
    return new Date(value).toLocaleString('es', { dateStyle: 'medium', timeStyle: 'short' });
  }

  private setRead(message: ContactMessage, isRead: boolean): void {
    this.contact.setRead(message.id, isRead).subscribe({
      next: (updated) =>
        this.messages.update(
          (list) => list?.map((item) => (item.id === updated.id ? updated : item)) ?? null,
        ),
      error: () => this.fail(),
    });
  }

  private fail(): void {
    this.toast.add({
      severity: 'error',
      summary: 'Error',
      detail: 'No se ha podido actualizar el mensaje.',
    });
  }
}
