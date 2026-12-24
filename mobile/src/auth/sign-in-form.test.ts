import { validateSignInForm } from './sign-in-form';

const valid = { firstName: 'Ada', email: ' ada@example.com ', password: '12345678' };

test('a complete form has no errors', () => {
  expect(validateSignInForm('createAccount', valid)).toEqual({});
  expect(validateSignInForm('signIn', { ...valid, firstName: '' })).toEqual({});
});

test('each field reports its own problem', () => {
  expect(validateSignInForm('createAccount', { firstName: ' ', email: 'ada@', password: 'short' })).toEqual({
    firstName: 'errors.firstNameRequired',
    email: 'errors.emailInvalid',
    password: 'errors.passwordTooShort',
  });
});

test('an existing account may have a short password', () => {
  expect(validateSignInForm('signIn', { ...valid, password: 'short' })).toEqual({});
  expect(validateSignInForm('signIn', { ...valid, password: '' })).toEqual({
    password: 'errors.passwordRequired',
  });
});
