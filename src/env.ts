function required(name: string, value: string | undefined): string {
  if (!value) {
    throw new Error(`${name} is missing. Copy .env.example to .env and fill it in, then restart Expo.`);
  }
  return value;
}

// Expo replaces these at build time: each variable must be written in full.
export const env = {
  supabaseUrl: required('EXPO_PUBLIC_SUPABASE_URL', process.env.EXPO_PUBLIC_SUPABASE_URL),
  supabaseKey: required(
    'EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY',
    process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  ),
};
