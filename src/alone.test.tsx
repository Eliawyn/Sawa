import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, screen, waitFor } from '@testing-library/react-native';
import { useLocales } from 'expo-localization';
import { router, type Href } from 'expo-router';
import { renderRouter } from 'expo-router/testing-library';

import { supabase } from '@/lib/supabase';
import { fakeDatabase, movementRow, newAccount, USER_ID } from '@/test-utils/fake-database';

jest.mock('expo-localization', () => ({ useLocales: jest.fn() }));
jest.mock('@expo-google-fonts/plus-jakarta-sans', () => ({ useFonts: () => [true, null] }));

const session = { user: { id: USER_ID, email: 'ada@example.com' } } as never;

/** Opens the app, then a screen on top of the tabs. */
async function launch(language: 'fr' | 'en', path?: Href) {
  jest.mocked(useLocales).mockReturnValue([{ languageCode: language }] as never);
  await renderRouter('./src/app');
  if (!path) return;
  await screen.findByRole('button', { name: language === 'fr' ? 'Ton profil' : 'Your profile' });
  await act(async () => router.push(path));
}

/** Intl uses non-breaking spaces in French, which \s also matches. */
const text = (value: string) => new RegExp(`^${value.replaceAll(' ', '\\s')}$`);

beforeEach(async () => {
  jest.useFakeTimers({ now: new Date(2026, 11, 24, 12), doNotFake: ['nextTick', 'setImmediate'] });
  await AsyncStorage.clear();
  jest.spyOn(supabase.auth, 'getSession').mockResolvedValue({ data: { session }, error: null });
  jest.spyOn(supabase.auth, 'onAuthStateChange').mockReturnValue({
    data: { subscription: { unsubscribe: jest.fn() } },
  } as never);
});
afterEach(() => jest.useRealTimers());

test('the guided start saves the answers and opens the right month', async () => {
  const tables = fakeDatabase(newAccount({ onboarded: false }));
  await launch('fr');
  await fireEvent.press(await screen.findByRole('checkbox', { name: 'Loyer ou crédit' }));
  await fireEvent.press(screen.getByRole('checkbox', { name: 'Internet' }));
  await fireEvent.press(screen.getByRole('checkbox', { name: 'Assurance auto' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Continuer avec 3 dépenses' }));

  await fireEvent.changeText(screen.getByLabelText('Montant pour Loyer ou crédit'), '900');
  await fireEvent.press(screen.getByRole('button', { name: 'Continuer' }));
  expect(screen.getByText(/Indique les dates en rouge/)).toBeTruthy();
  await fireEvent.changeText(screen.getByLabelText('Jour du mois pour Loyer ou crédit'), '5');
  await fireEvent.changeText(screen.getByLabelText('Montant pour Assurance auto'), '480,50');
  await fireEvent.changeText(screen.getByLabelText('Jour et mois pour Assurance auto'), '2001');
  await fireEvent.press(screen.getByRole('button', { name: 'Continuer' }));

  await fireEvent.changeText(screen.getByLabelText('Sur ton compte aujourd’hui'), '1000');
  await fireEvent.changeText(screen.getByLabelText('Ton salaire par mois'), '2300');
  await fireEvent.changeText(screen.getByLabelText('Reçu le'), '27');
  await fireEvent.press(screen.getByRole('button', { name: 'Voir mon mois' }));

  expect(await screen.findByText('Janvier 2027')).toBeTruthy();
  expect(screen.getByText('À avoir sur ton compte le 1er janvier')).toBeTruthy();
  expect(screen.getByText(text('1 380,50 €'))).toBeTruthy();
  // €1,000 today, then the December salary.
  expect(screen.getByText(text('Solde prévu 3 300 €'))).toBeTruthy();
  expect(screen.getByText(text('919,50 €'))).toBeTruthy();

  expect(tables.movements).toMatchObject([
    { name: 'Loyer ou crédit', amount_cents: 90000, unit: 'month', first_date: '2026-12-05' },
    { name: 'Assurance auto', amount_cents: 48050, unit: 'year', first_date: '2027-01-20' },
    { name: 'Salaire', kind: 'income', first_date: '2026-12-27' },
  ]);
  expect(tables.profiles[0].onboarded_at).not.toBeNull();
  // Ticked without an amount: not created, but offered on the home screen.
  expect(await screen.findByText('À compléter')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Internet' })).toBeTruthy();
});

test.each([0, 1, 2])('the guided start can be skipped on page %i and does not come back', async (page) => {
  const tables = fakeDatabase(newAccount({ onboarded: false }));
  await launch('en');
  await fireEvent.press(await screen.findByRole('checkbox', { name: 'Gym' }));
  if (page > 0) await fireEvent.press(screen.getByRole('button', { name: 'Continue with 1 expense' }));
  if (page > 1) await fireEvent.press(screen.getByRole('button', { name: 'Continue' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Skip' }));
  expect(await screen.findByText('Your month starts here')).toBeTruthy();
  expect(tables.movements).toEqual([]);

  await screen.unmount();
  await launch('en');
  expect(await screen.findByText('Your month starts here')).toBeTruthy();
});

test('without a network, the app offers to try again', async () => {
  const tables = newAccount();
  fakeDatabase(tables, { message: 'TypeError: Network request failed' });
  await launch('en');
  expect(await screen.findByText(/No connection/)).toBeTruthy();
  fakeDatabase(tables);
  await fireEvent.press(screen.getByRole('button', { name: 'Try again' }));
  expect(await screen.findByText('Your month starts here')).toBeTruthy();
});

test('typing a balance shows what is missing', async () => {
  const tables = newAccount();
  tables.movements = [
    movementRow({ id: 'rent', name: 'Rent', amount_cents: 90000, first_date: '2026-12-01' }),
  ];
  fakeDatabase(tables);
  await launch('en');
  await fireEvent.press(await screen.findByRole('button', { name: 'Add your balance' }));
  await fireEvent.changeText(screen.getByLabelText('Balance on your account today'), '682');
  await fireEvent.press(screen.getByRole('button', { name: 'Save' }));
  expect(await screen.findByText('€218 short')).toBeTruthy();
  expect(tables.accounts[0].balance_cents).toBe(68200);
  // Nothing about a household while there is none.
  expect(screen.queryByText(/joint/i)).toBeNull();
});

test('adds an income on a date chosen in the calendar', async () => {
  const tables = fakeDatabase(newAccount());
  await launch('fr', '/movement');
  await fireEvent.press(await screen.findByRole('radio', { name: 'Entrée' }));
  await fireEvent.changeText(screen.getByLabelText('Nom'), 'Salaire');
  await fireEvent.changeText(screen.getByLabelText('Montant (€)'), '2300');
  await fireEvent.press(screen.getByRole('button', { name: 'Prochaine date' }));
  expect(screen.getByText('Décembre 2026')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Mois suivant' }));
  await fireEvent.press(screen.getByRole('button', { name: text('25 janvier 2027') }));
  // Choosing a day closes the calendar.
  expect(screen.queryByText('Janvier 2027')).toBeNull();
  await fireEvent.press(screen.getByRole('button', { name: 'Ajouter' }));
  await waitFor(() =>
    expect(tables.movements).toMatchObject([
      { name: 'Salaire', kind: 'income', amount_cents: 230000, first_date: '2027-01-25' },
    ]),
  );
});

test('edits the name and the date of an income', async () => {
  const tables = newAccount();
  tables.movements = [
    movementRow({
      id: 'pay',
      name: 'Pay',
      kind: 'income',
      amount_cents: 230000,
      first_date: '2026-12-27',
    }),
  ];
  fakeDatabase(tables);
  await launch('en', '/movement?id=pay');
  await fireEvent.changeText(await screen.findByLabelText('Name'), 'Salary');
  await fireEvent.press(screen.getByRole('button', { name: 'Next date' }));
  await fireEvent.press(screen.getByRole('button', { name: '28 December 2026' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Save' }));
  await waitFor(() =>
    expect(tables.movements).toMatchObject([
      { name: 'Salary', kind: 'income', first_date: '2026-12-28' },
    ]),
  );
});

describe('editing an amount', () => {
  function rent() {
    const tables = newAccount();
    tables.movements = [
      movementRow({ id: 'rent', name: 'Rent', amount_cents: 90000, first_date: '2026-10-01' }),
    ];
    return fakeDatabase(tables);
  }

  async function changeAmount(amount: string) {
    await launch('en', '/movement?id=rent');
    await fireEvent.changeText(await screen.findByLabelText('Amount (€)'), amount);
    await fireEvent.press(screen.getByRole('button', { name: 'Save' }));
  }

  test('asks, then corrects', async () => {
    const tables = rent();
    await changeAmount('950');
    expect(screen.getByText('Say whether it is a correction or a change.')).toBeTruthy();
    await fireEvent.press(screen.getByRole('radio', { name: 'It’s a correction' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(tables.movements[0].amount_cents).toBe(95000));
  });

  test('asks, then changes from a due date', async () => {
    const tables = rent();
    const rpc = jest.spyOn(supabase, 'rpc').mockResolvedValue({ data: 'new', error: null } as never);
    await changeAmount('950');
    await fireEvent.press(screen.getByRole('radio', { name: 'It changes on a date' }));
    await fireEvent.press(screen.getByRole('radio', { name: '1 January 2027' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() =>
      expect(rpc).toHaveBeenCalledWith('change_amount', {
        movement: 'rent',
        new_amount_cents: 95000,
        from_date: '2027-01-01',
      }),
    );
    expect(tables.movements[0].amount_cents).toBe(90000);
  });

  test('stopping keeps the past months', async () => {
    const tables = rent();
    await launch('en', '/movement?id=rent');
    await fireEvent.press(await screen.findByRole('button', { name: 'Stop or delete' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Stop from now on' }));
    await waitFor(() => expect(tables.movements[0].last_date).toBe('2026-12-24'));
  });
});

test('the calendar shows the chosen month and filters on a day', async () => {
  const tables = newAccount();
  tables.movements = [
    movementRow({ id: 'a', name: 'Rent', amount_cents: 90000, first_date: '2026-12-31' }),
    movementRow({ id: 'b', name: 'Gym', amount_cents: 3200, first_date: '2026-12-28' }),
  ];
  fakeDatabase(tables);
  await launch('en', '/calendar');
  expect(await screen.findByText('December 2026')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Next month' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Next month' }));
  expect(await screen.findByText('February 2027')).toBeTruthy();
  // The 31st falls on the 28th in February.
  await fireEvent.press(screen.getByRole('button', { name: '28 February, Rent, Gym' }));
  await fireEvent.press(screen.getByRole('button', { name: '1 February' }));
  expect(screen.getByText('Nothing planned on that day.')).toBeTruthy();
});

test('a renamed category keeps its name in the other language', async () => {
  const tables = fakeDatabase(newAccount());
  await launch('fr', '/categories');
  await fireEvent.press(await screen.findByRole('button', { name: 'Logement' }));
  await fireEvent.changeText(screen.getByLabelText('Nom'), 'Appart');
  await fireEvent.press(screen.getByRole('button', { name: 'Enregistrer' }));
  await waitFor(() => expect(tables.categories[0].name).toBe('Appart'));

  await screen.unmount();
  await launch('en', '/categories');
  expect(await screen.findByRole('button', { name: 'Appart' })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Groceries' })).toBeTruthy();
});
