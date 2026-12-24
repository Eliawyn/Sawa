import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';

import type { Locale } from '@/i18n/format';
import { supabase } from '@/lib/supabase';

/** exp://<address>/--/auth/callback in Expo Go, sawa://auth/callback once installed. */
const callbackUrl = () => Linking.createURL('auth/callback');
const resetUrl = () => Linking.createURL('auth/reset');

export async function signInWithEmail(email: string, password: string): Promise<void> {
  const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
  if (error) throw error;
}

/** Returns false when the address must be confirmed before signing in. */
export async function createAccount(
  form: { firstName: string; email: string; password: string },
  locale: Locale,
): Promise<boolean> {
  const { data, error } = await supabase.auth.signUp({
    email: form.email.trim(),
    password: form.password,
    // Read by the database when it creates the profile.
    options: { data: { display_name: form.firstName.trim(), locale } },
  });
  if (error) throw error;
  return data.session !== null;
}

/** Returns false when the person closes the browser. */
export async function signInWithGoogle(): Promise<boolean> {
  const redirectTo = callbackUrl();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo, skipBrowserRedirect: true },
  });
  if (error) throw error;

  const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
  if (result.type !== 'success') return false;
  await exchangeCodeFromUrl(result.url);
  return true;
}

export async function sendPasswordReset(email: string): Promise<void> {
  const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
    redirectTo: resetUrl(),
  });
  if (error) throw error;
}

export async function exchangeCode(code: string): Promise<void> {
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) throw error;
}

export async function updatePassword(password: string): Promise<void> {
  const { error } = await supabase.auth.updateUser({ password });
  if (error) throw error;
}

/** Only signs out this phone. */
export async function signOut(): Promise<void> {
  const { error } = await supabase.auth.signOut({ scope: 'local' });
  if (error) throw error;
}

async function exchangeCodeFromUrl(url: string): Promise<void> {
  const params = new URL(url).searchParams;
  const code = params.get('code');
  if (!code) {
    throw new Error(params.get('error_description') ?? 'No code in the sign-in response');
  }
  await exchangeCode(code);
}
