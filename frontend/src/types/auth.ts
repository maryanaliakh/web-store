export interface CreateUserData {
  name: string;
  email: string;
  password: string;
  phone: string;
  keepSignedIn: boolean;
  newsletterConsent: boolean;
  termsAccepted: boolean;
}

export interface LoginUserData {
  email: string;
  password: string;
  rememberMe: boolean;
}
