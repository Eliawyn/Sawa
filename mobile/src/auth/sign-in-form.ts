import { MIN_PASSWORD_LENGTH } from '@/config';
import type { ErrorKey } from '@/lib/error-message';

export type SignInMode = 'signIn' | 'createAccount';
export type SignInForm = { firstName: string; email: string; password: string };
export type SignInFormErrors = Partial<Record<keyof SignInForm, ErrorKey>>;

export function isEmail(text: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text.trim());
}

export function validateSignInForm(mode: SignInMode, form: SignInForm): SignInFormErrors {
  const errors: SignInFormErrors = {};
  if (mode === 'createAccount' && !form.firstName.trim()) {
    errors.firstName = 'errors.firstNameRequired';
  }
  if (!isEmail(form.email)) errors.email = 'errors.emailInvalid';
  if (!form.password) {
    errors.password = 'errors.passwordRequired';
  } else if (mode === 'createAccount' && form.password.length < MIN_PASSWORD_LENGTH) {
    errors.password = 'errors.passwordTooShort';
  }
  return errors;
}
