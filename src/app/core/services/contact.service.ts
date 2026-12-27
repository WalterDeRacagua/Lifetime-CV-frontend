import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ContactMessage, ContactRequest } from '../models/contact-message.model';
import { Api } from './api.service';

@Injectable({ providedIn: 'root' })
export class ContactService {
  private readonly api = inject(Api);

  send(message: ContactRequest): Observable<void> {
    return this.api.send('POST', 'contact', message);
  }

  list(): Observable<ContactMessage[]> {
    return this.api.get('contact');
  }

  setRead(id: number, isRead: boolean): Observable<ContactMessage> {
    return this.api.send('PATCH', `contact/${id}/read`, { isRead });
  }

  remove(id: number): Observable<void> {
    return this.api.send('DELETE', `contact/${id}`);
  }
}
