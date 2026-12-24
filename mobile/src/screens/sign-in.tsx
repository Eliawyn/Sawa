import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import {
  createAccount,
  sendPasswordReset,
  signInWithEmail,
  signInWithGoogle,
} from '@/auth/auth-actions';
import {
  isEmail,
  validateSignInForm,
  type SignInFormErrors,
  type SignInMode,
} from '@/auth/sign-in-form';
import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { IconBadge } from '@/components/icon-badge';
import { Screen } from '@/components/screen';
import { SegmentedControl } from '@/components/segmented-control';
import { TextField, type TextFieldRef } from '@/components/text-field';
import { MIN_PASSWORD_LENGTH } from '@/config';
import { useLanguage } from '@/i18n/language-provider';
import { errorKey, type ErrorKey } from '@/lib/error-message';
import { theme } from '@/theme';

type Pending = 'email' | 'google' | 'reset' | null;
type Message = { kind: 'error'; key: ErrorKey } | { kind: 'info'; key: InfoKey } | null;
type InfoKey = 'auth.confirmEmailSent' | 'auth.resetSent';

export function SignIn() {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const [mode, setMode] = useState<SignInMode>('signIn');
  const [firstName, setFirstName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<SignInFormErrors>({});
  const [message, setMessage] = useState<Message>(null);
  const [pending, setPending] = useState<Pending>(null);
  const emailRef = useRef<TextFieldRef>(null);
  const passwordRef = useRef<TextFieldRef>(null);
  const isNew = mode === 'createAccount';

  function changeMode(next: SignInMode) {
    setMode(next);
    setErrors({});
    setMessage(null);
  }

  async function run(action: Exclude<Pending, null>, task: () => Promise<InfoKey | null>) {
    setMessage(null);
    setPending(action);
    try {
      const info = await task();
      if (info) setMessage({ kind: 'info', key: info });
    } catch (error) {
      const key = errorKey(error);
      const googleFailed = action === 'google' && key === 'errors.general';
      setMessage({ kind: 'error', key: googleFailed ? 'errors.google' : key });
    } finally {
      setPending(null);
    }
  }

  function submit() {
    if (pending) return;
    const form = { firstName, email, password };
    const found = validateSignInForm(mode, form);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    void run('email', async () => {
      if (isNew) return (await createAccount(form, locale)) ? null : 'auth.confirmEmailSent';
      await signInWithEmail(email, password);
      return null;
    });
  }

  function forgotPassword() {
    if (!isEmail(email)) {
      setErrors({ email: 'errors.emailInvalid' });
      return;
    }
    setErrors({});
    void run('reset', async () => {
      await sendPasswordReset(email);
      return 'auth.resetSent';
    });
  }

  function google() {
    setErrors({});
    void run('google', async () => {
      await signInWithGoogle();
      return null;
    });
  }

  const errorText = (key?: ErrorKey) => key && t(key, { count: MIN_PASSWORD_LENGTH });

  return (
    <Screen>
      <Card background="me" style={styles.welcome}>
        <View style={styles.badges}>
          <IconBadge
            icon="calendar-blank"
            size={52}
            background={theme.colors.card}
            color={theme.colors.primary}
          />
          <IconBadge icon="house" size={52} background={theme.colors.partner} />
          <IconBadge icon="piggy-bank" size={52} background={theme.colors.joint} />
        </View>
        <AppText variant="headline">{t('auth.welcomeTitle')}</AppText>
        <AppText>{t('auth.welcomeText')}</AppText>
      </Card>

      <Card style={styles.form}>
        <SegmentedControl
          label={t('auth.mode')}
          value={mode}
          onChange={changeMode}
          options={[
            { value: 'signIn', label: t('auth.signInTab') },
            { value: 'createAccount', label: t('auth.createAccountTab') },
          ]}
        />
        {isNew && (
          <TextField
            label={t('auth.firstName')}
            value={firstName}
            onChangeText={setFirstName}
            error={errorText(errors.firstName)}
            autoComplete="given-name"
            textContentType="givenName"
            returnKeyType="next"
            submitBehavior="submit"
            onSubmitEditing={() => emailRef.current?.focus()}
          />
        )}
        <TextField
          ref={emailRef}
          label={t('auth.email')}
          value={email}
          onChangeText={setEmail}
          error={errorText(errors.email)}
          placeholder={t('auth.emailPlaceholder')}
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          textContentType="username"
          keyboardType="email-address"
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={() => passwordRef.current?.focus()}
        />
        <TextField
          ref={passwordRef}
          label={t('auth.password')}
          value={password}
          onChangeText={setPassword}
          error={errorText(errors.password)}
          hint={isNew ? t('auth.passwordHint', { count: MIN_PASSWORD_LENGTH }) : undefined}
          secureTextEntry
          autoCapitalize="none"
          autoComplete={isNew ? 'new-password' : 'current-password'}
          textContentType={isNew ? 'newPassword' : 'password'}
          returnKeyType="go"
          onSubmitEditing={submit}
        />
        {!isNew && (
          <View style={styles.forgot}>
            <Button
              variant="link"
              label={t('auth.forgotPassword')}
              onPress={forgotPassword}
              loading={pending === 'reset'}
              disabled={pending !== null}
            />
          </View>
        )}
        {message && (
          <AppText
            variant="small"
            color={message.kind === 'error' ? 'danger' : 'income'}
            accessibilityRole="alert">
            {message.kind === 'error' ? errorText(message.key) : t(message.key)}
          </AppText>
        )}
        <Button
          label={t(isNew ? 'auth.createAccount' : 'auth.signIn')}
          onPress={submit}
          loading={pending === 'email'}
          disabled={pending !== null}
        />
        <View style={styles.separator} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <View style={styles.line} />
          <AppText variant="small" color="textMuted">
            {t('common.or')}
          </AppText>
          <View style={styles.line} />
        </View>
        <Button
          variant="outline"
          label={t('auth.continueWithGoogle')}
          onPress={google}
          loading={pending === 'google'}
          disabled={pending !== null}
        />
      </Card>

      <AppText variant="small" color="textMuted" style={styles.privacy}>
        {t('auth.privacy')}
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  welcome: { borderRadius: 34, paddingHorizontal: 24, paddingVertical: 20 },
  badges: { flexDirection: 'row', gap: 8 },
  form: { paddingTop: 14 },
  forgot: { alignItems: 'flex-start', marginVertical: -8 },
  separator: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  line: { flex: 1, height: 1, backgroundColor: theme.colors.bar },
  privacy: { marginTop: 'auto', textAlign: 'center' },
});
