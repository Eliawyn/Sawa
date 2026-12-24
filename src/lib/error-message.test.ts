import { errorKey } from './error-message';

test('known codes, network failures and everything else', () => {
  const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
  expect(errorKey({ code: 'invalid_credentials' })).toBe('errors.invalidCredentials');
  expect(errorKey({ name: 'AuthRetryableFetchError' })).toBe('errors.network');
  expect(errorKey({ code: '', message: 'TypeError: Network request failed' })).toBe('errors.network');
  expect(
    errorKey({ code: '', message: 'Error: fetch failed: Could not connect to the server.' }),
  ).toBe('errors.network');
  expect(errorKey({ code: '22023', message: 'date_out_of_range' })).toBe('errors.dateOutOfRange');
  expect(warn).not.toHaveBeenCalled();
  expect(errorKey({ code: 'toString' })).toBe('errors.general');
  expect(errorKey(null)).toBe('errors.general');
  expect(warn).toHaveBeenCalledTimes(2);
});
