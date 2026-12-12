export interface User {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: string;
  permission?: string;
  newsletter_consent: boolean;
}
