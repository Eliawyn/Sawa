// "Sky and peach" theme. The only file where colors are hard-coded.
export const theme = {
  font: 'Plus Jakarta Sans', // weights 500, 600, 700
  colors: {
    background: '#F5FAFD', // screen background
    card: '#FFFFFF', // cards
    text: '#22303C', // text
    textMuted: '#566471', // secondary text
    link: '#2B587C', // links
    me: '#CBE5F5', // main card, me
    partner: '#FFDCC8', // partner, money to set aside
    joint: '#D6ECD9', // joint account
    primary: '#2B587C', // buttons, active choices
    onPrimary: '#FFFFFF', // text on buttons
    bar: '#D9E9F3', // normal months, separators
    barHigh: '#F2AC82', // heavy months
    income: '#1C6137', // income
    danger: '#A3344A', // shortfall, deletion
    switchOff: '#A3ABA6', // switch off
  },
  radius: { chip: 13, tile: 15, button: 19, card: 25, hero: 29 },
  spacing: { screen: 20, card: 18, gap: 14 },
  text: { hero: 56, title: 24, section: 16, body: 15, small: 13, caption: 12 },
  minTouch: 44,
} as const;

// Same keys as the categories.color column in the database.
// bg: badge; fg: icon; mid: bars and charts.
export const categoryColors = {
  blue: { bg: '#D5E6F5', fg: '#2B587C', mid: '#8DB9DC' },
  orange: { bg: '#FFDFCB', fg: '#94451F', mid: '#F2AC82' },
  yellow: { bg: '#FBEDBB', fg: '#705300', mid: '#E8C95C' },
  cyan: { bg: '#CFECEE', fg: '#1F5F66', mid: '#83C6CB' },
  lime: { bg: '#E7EFC6', fg: '#53621C', mid: '#B5C96F' },
  green: { bg: '#D3EBD5', fg: '#2C6238', mid: '#8CC596' },
  pink: { bg: '#FBDADF', fg: '#94364A', mid: '#E99AA8' },
  teal: { bg: '#CDEBE0', fg: '#1E6350', mid: '#78BFA6' },
  gray: { bg: '#E6E9EB', fg: '#4B565E', mid: '#AAB5BC' },
  emerald: { bg: '#C5EACF', fg: '#1C6137', mid: '#6DBB86' },
  red: { bg: '#FFD7D1', fg: '#9A3A2C', mid: '#EF9485' },
  beige: { bg: '#EFE9DF', fg: '#625744', mid: '#C4B69C' },
} as const;
