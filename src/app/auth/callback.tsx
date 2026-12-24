import { Redirect } from 'expo-router';

/** Android also opens the Google return address as a link: the sign-in screen handles the code. */
export default function AuthCallback() {
  return <Redirect href="/" />;
}
