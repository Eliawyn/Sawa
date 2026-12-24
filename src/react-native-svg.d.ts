import 'react-native-svg';

// The Phosphor sources pass className, which only exists on the web.
declare module 'react-native-svg' {
  interface SvgProps {
    className?: string;
  }
}
