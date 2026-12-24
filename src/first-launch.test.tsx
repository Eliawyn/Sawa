import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, screen, waitFor } from '@testing-library/react-native';
import { getLocales, useLocales } from 'expo-localization';
import { Dimensions } from 'react-native';
import { renderRouter } from 'expo-router/testing-library';

import { supabase } from '@/lib/supabase';
import { fakeDatabase, newAccount } from '@/test-utils/fake-database';

jest.mock('expo-localization', () => ({ getLocales: jest.fn(), useLocales: jest.fn() }));
jest.mock('@expo-google-fonts/plus-jakarta-sans', () => ({ useFonts: () => [true, null] }));

type AuthListener = Parameters<typeof supabase.auth.onAuthStateChange>[0];
let emit: AuthListener;

const session = { user: { id: 'user-1', email: 'ada@example.com' } } as never;

async function launch(phoneLanguage: string) {
  const locales = [{ languageCode: phoneLanguage }];
  jest.mocked(getLocales).mockReturnValue(locales as never);
  jest.mocked(useLocales).mockReturnValue(locales as never);
  await renderRouter('./src/app');
}

beforeEach(async () => {
  await AsyncStorage.clear();
  fakeDatabase(newAccount());
  jest
    .spyOn(supabase.auth, 'getSession')
    .mockResolvedValue({ data: { session: null }, error: null });
  jest.spyOn(supabase.auth, 'onAuthStateChange').mockImplementation((listener) => {
    emit = listener as AuthListener;
    return { data: { subscription: { unsubscribe: jest.fn() } } } as never;
  });
});

test('the intro goes through three pages, then never comes back', async () => {
  await launch('fr');
  expect(await screen.findByText('Sache combien il te faut')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Suivant' }));
  expect(screen.getByLabelText('Étape 2 sur 3')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Suivant' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Commencer' }));
  expect(await screen.findByText('Tes dépenses fixes, sans surprise')).toBeTruthy();
  expect(await AsyncStorage.getItem('introSeen')).toBe('true');

  await screen.unmount();
  await launch('fr');
  expect(await screen.findByText('Tes dépenses fixes, sans surprise')).toBeTruthy();
});

test('swiping also goes through the intro', async () => {
  await launch('fr');
  const pages = await screen.findByTestId('intro-pages');
  const { width } = Dimensions.get('window');
  const swipeTo = (page: number) =>
    fireEvent(pages, 'momentumScrollEnd', { nativeEvent: { contentOffset: { x: page * width } } });
  await swipeTo(2);
  expect(screen.getByLabelText('Étape 3 sur 3')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Commencer' })).toBeTruthy();
  await swipeTo(1);
  expect(screen.getByLabelText('Étape 2 sur 3')).toBeTruthy();
});

test('the intro can be skipped, in English on a phone in another language', async () => {
  await launch('nl');
  await fireEvent.press(await screen.findByRole('button', { name: 'Skip' }));
  expect(await screen.findByText('Your fixed expenses, no surprises')).toBeTruthy();
});

test('creating an account sends the first name and language, then opens the app', async () => {
  await AsyncStorage.setItem('introSeen', 'true');
  const signUp = jest
    .spyOn(supabase.auth, 'signUp')
    .mockResolvedValue({ data: { session }, error: null } as never);
  await launch('fr');
  await fireEvent.press(await screen.findByRole('tab', { name: 'Créer un compte' }));

  await fireEvent.press(screen.getByRole('button', { name: 'Créer mon compte' }));
  expect(screen.getByText('Écris ton prénom.')).toBeTruthy();
  expect(signUp).not.toHaveBeenCalled();

  await fireEvent.changeText(screen.getByLabelText('Prénom'), 'Ada');
  await fireEvent.changeText(screen.getByLabelText('E-mail'), 'ada@example.com');
  await fireEvent.changeText(screen.getByLabelText('Mot de passe'), 'test-only-pass');
  await fireEvent.press(screen.getByRole('button', { name: 'Créer mon compte' }));
  await waitFor(() =>
    expect(signUp).toHaveBeenCalledWith({
      email: 'ada@example.com',
      password: 'test-only-pass',
      options: { data: { display_name: 'Ada', locale: 'fr' } },
    }),
  );

  await act(async () => emit('SIGNED_IN', session));
  expect(await screen.findByRole('button', { name: 'Ton profil' })).toBeTruthy();
});

test('changing the language in the profile applies at once and is kept', async () => {
  jest.mocked(supabase.auth.getSession).mockResolvedValue({ data: { session }, error: null });
  await launch('fr');
  await fireEvent.press(await screen.findByRole('button', { name: 'Ton profil' }));
  expect(await screen.findByText('Ada')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Langue' }));
  await fireEvent.press(screen.getByRole('tab', { name: 'English' }));
  expect(await screen.findByText('Your profile')).toBeTruthy();
  expect(await AsyncStorage.getItem('language')).toBe('en');
});

test('a saved session that cannot be refreshed offers to try again instead of signing out', async () => {
  await AsyncStorage.setItem('introSeen', 'true');
  jest.mocked(supabase.auth.getSession).mockResolvedValueOnce({
    data: { session: null },
    error: { name: 'AuthRetryableFetchError', message: 'Network request failed' },
  } as never);
  await launch('en');
  expect(await screen.findByText(/No connection/)).toBeTruthy();
  jest.mocked(supabase.auth.getSession).mockResolvedValue({ data: { session }, error: null });
  await fireEvent.press(screen.getByRole('button', { name: 'Try again' }));
  expect(await screen.findByRole('button', { name: 'Your profile' })).toBeTruthy();
});
