export interface ContactRequest {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface ContactMessage extends ContactRequest {
  id: number;
  isRead: boolean;
  createdAt: string;
}
