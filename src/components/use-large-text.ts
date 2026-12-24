import { useWindowDimensions } from 'react-native';

/** True when the text size of the phone is too large for several buttons on one line. */
export function useLargeText(): boolean {
  return useWindowDimensions().fontScale > 1.3;
}
