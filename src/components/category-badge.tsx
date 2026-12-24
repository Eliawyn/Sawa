import { categoryColors } from '@/theme';

import { isIconName } from './icon';
import { IconBadge } from './icon-badge';

export type CategoryColor = keyof typeof categoryColors;

/** Takes the color as stored in the database. */
export function getCategoryColors(color: string) {
  const known = Object.hasOwn(categoryColors, color);
  return categoryColors[known ? (color as CategoryColor) : 'beige'];
}

/** Takes the icon and color of a category as stored in the database. */
export function CategoryBadge({ icon, color, size }: { icon: string; color: string; size?: number }) {
  const { bg, fg } = getCategoryColors(color);
  return (
    <IconBadge icon={isIconName(icon) ? icon : 'dots-three'} background={bg} color={fg} size={size} />
  );
}
