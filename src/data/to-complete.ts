import AsyncStorage from '@react-native-async-storage/async-storage';

import { isStarterKey, type StarterKey } from './starters';

// Expenses ticked in the guided start without an amount. They stay on this phone: nothing is
// created in the database until there is an amount.
const storageKey = (userId: string) => `toComplete:${userId}`;

export async function readToComplete(userId: string): Promise<StarterKey[]> {
  try {
    const stored: unknown = JSON.parse((await AsyncStorage.getItem(storageKey(userId))) ?? '[]');
    return Array.isArray(stored) ? stored.filter(isStarterKey) : [];
  } catch {
    return [];
  }
}

export async function writeToComplete(userId: string, keys: readonly StarterKey[]): Promise<void> {
  await AsyncStorage.setItem(storageKey(userId), JSON.stringify(keys));
}

export async function removeToComplete(userId: string, key: StarterKey): Promise<void> {
  const keys = await readToComplete(userId);
  await writeToComplete(userId, keys.filter((other) => other !== key));
}
