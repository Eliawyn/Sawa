// One import per icon: the package index would load more than a thousand of them.
import { AirplaneTiltIcon } from 'phosphor-react-native/src/icons/AirplaneTilt';
import { ArrowsLeftRightIcon } from 'phosphor-react-native/src/icons/ArrowsLeftRight';
import { BabyIcon } from 'phosphor-react-native/src/icons/Baby';
import { BarbellIcon } from 'phosphor-react-native/src/icons/Barbell';
import { BasketIcon } from 'phosphor-react-native/src/icons/Basket';
import { CalendarBlankIcon } from 'phosphor-react-native/src/icons/CalendarBlank';
import { CarIcon } from 'phosphor-react-native/src/icons/Car';
import { CaretLeftIcon } from 'phosphor-react-native/src/icons/CaretLeft';
import { CaretRightIcon } from 'phosphor-react-native/src/icons/CaretRight';
import { ChartBarIcon } from 'phosphor-react-native/src/icons/ChartBar';
import { CheckIcon } from 'phosphor-react-native/src/icons/Check';
import { CoinsIcon } from 'phosphor-react-native/src/icons/Coins';
import { DotsThreeIcon } from 'phosphor-react-native/src/icons/DotsThree';
import { GiftIcon } from 'phosphor-react-native/src/icons/Gift';
import { GraduationCapIcon } from 'phosphor-react-native/src/icons/GraduationCap';
import { HeartbeatIcon } from 'phosphor-react-native/src/icons/Heartbeat';
import { HouseIcon } from 'phosphor-react-native/src/icons/House';
import { LightningIcon } from 'phosphor-react-native/src/icons/Lightning';
import { PawPrintIcon } from 'phosphor-react-native/src/icons/PawPrint';
import { PiggyBankIcon } from 'phosphor-react-native/src/icons/PiggyBank';
import { PlayCircleIcon } from 'phosphor-react-native/src/icons/PlayCircle';
import { PlusIcon } from 'phosphor-react-native/src/icons/Plus';
import { SquaresFourIcon } from 'phosphor-react-native/src/icons/SquaresFour';
import { TranslateIcon } from 'phosphor-react-native/src/icons/Translate';
import { UserIcon } from 'phosphor-react-native/src/icons/User';
import { UsersIcon } from 'phosphor-react-native/src/icons/Users';
import { WifiHighIcon } from 'phosphor-react-native/src/icons/WifiHigh';
import { XIcon } from 'phosphor-react-native/src/icons/X';

import { theme } from '@/theme';

// Keys are the Phosphor names, as stored in categories.icon.
const icons = {
  'airplane-tilt': AirplaneTiltIcon,
  'arrows-left-right': ArrowsLeftRightIcon,
  baby: BabyIcon,
  barbell: BarbellIcon,
  basket: BasketIcon,
  'calendar-blank': CalendarBlankIcon,
  car: CarIcon,
  'caret-left': CaretLeftIcon,
  'caret-right': CaretRightIcon,
  'chart-bar': ChartBarIcon,
  check: CheckIcon,
  coins: CoinsIcon,
  'dots-three': DotsThreeIcon,
  gift: GiftIcon,
  'graduation-cap': GraduationCapIcon,
  heartbeat: HeartbeatIcon,
  house: HouseIcon,
  lightning: LightningIcon,
  'paw-print': PawPrintIcon,
  'piggy-bank': PiggyBankIcon,
  'play-circle': PlayCircleIcon,
  plus: PlusIcon,
  'squares-four': SquaresFourIcon,
  translate: TranslateIcon,
  user: UserIcon,
  users: UsersIcon,
  'wifi-high': WifiHighIcon,
  x: XIcon,
};

export type IconName = keyof typeof icons;

export function isIconName(name: string): name is IconName {
  return Object.hasOwn(icons, name);
}

type Props = { name: IconName; size?: number; color?: string };

/** Decorative: the element around it carries the accessible name. */
export function Icon({ name, size = 22, color = theme.colors.text }: Props) {
  const Component = icons[name];
  return <Component size={size} color={color} />;
}
