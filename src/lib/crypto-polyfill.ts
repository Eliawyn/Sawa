// Hermes has no Web Crypto. Supabase needs it for the Google sign-in (PKCE): without it,
// it would fall back to Math.random and send the verifier unhashed.
import * as Crypto from 'expo-crypto';

if (typeof globalThis.crypto?.subtle === 'undefined') {
  Object.defineProperty(globalThis, 'crypto', {
    configurable: true,
    value: {
      getRandomValues: Crypto.getRandomValues,
      randomUUID: Crypto.randomUUID,
      subtle: {
        digest: (algorithm: string, data: BufferSource) =>
          Crypto.digest(algorithm as Crypto.CryptoDigestAlgorithm, data),
      },
    },
  });
}
