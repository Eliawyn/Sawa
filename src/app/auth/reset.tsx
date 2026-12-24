import { useLocalSearchParams } from 'expo-router';

import { ResetPassword } from '@/screens/reset-password';

export default function ResetPasswordRoute() {
  const { code } = useLocalSearchParams<{ code?: string }>();
  return <ResetPassword code={code} />;
}
