import type en from '@/i18n/locales/en.json';

export type ErrorKey = `errors.${keyof (typeof en)['errors']}`;

// Codes from https://supabase.com/docs/guides/auth/debugging/error-codes
const AUTH_ERRORS: Record<string, ErrorKey> = {
  email_address_invalid: 'errors.emailInvalid',
  email_address_not_authorized: 'errors.emailNotAllowed',
  email_exists: 'errors.accountExists',
  email_not_confirmed: 'errors.emailNotConfirmed',
  flow_state_expired: 'errors.linkExpired',
  flow_state_not_found: 'errors.linkExpired',
  invalid_credentials: 'errors.invalidCredentials',
  otp_expired: 'errors.linkExpired',
  over_email_send_rate_limit: 'errors.tooManyRequests',
  over_request_rate_limit: 'errors.tooManyRequests',
  same_password: 'errors.passwordSame',
  signup_disabled: 'errors.signUpDisabled',
  user_already_exists: 'errors.accountExists',
  weak_password: 'errors.passwordWeak',
};

// Raised by our own database functions, as the message of the error.
const DATABASE_ERRORS: Record<string, ErrorKey> = {
  category_not_allowed: 'errors.categoryNotAllowed',
  date_out_of_range: 'errors.dateOutOfRange',
  movement_not_found: 'errors.movementNotFound',
  sign_in_required: 'errors.signInRequired',
};

/** Turns any error into the key of a message to show. Unknown errors are logged. */
export function errorKey(error: unknown): ErrorKey {
  const { code, name, message } = (error ?? {}) as Partial<Record<string, unknown>>;
  if (typeof code === 'string' && Object.hasOwn(AUTH_ERRORS, code)) return AUTH_ERRORS[code];
  if (typeof message === 'string' && Object.hasOwn(DATABASE_ERRORS, message)) {
    return DATABASE_ERRORS[message];
  }
  if (
    name === 'AuthRetryableFetchError' ||
    // "fetch failed: Could not connect to the server." comes from Expo's own fetch.
    /network request failed|failed to fetch|fetch failed/i.test(String(message ?? ''))
  ) {
    return 'errors.network';
  }
  console.warn('Unexpected error', code ?? name, message);
  return 'errors.general';
}
