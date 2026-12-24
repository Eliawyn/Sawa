import { categoryColors } from '@/theme';

import { isIconName } from './icon';
import { IconBadge } from './icon-badge';

export type CategoryColor = keyof typeof categoryColors;

/** Takes the icon and color of a category as stored in the database. */
export function CategoryBadge({ icon, color, size }: { icon: string; color: string; size?: number }) {
  const known = Object.hasOwn(categoryColors, color);
  const { bg, fg } = categoryColors[known ? (color as CategoryColor) : 'beige'];
  return (
    <IconBadge icon={isIconName(icon) ? icon : 'dots-three'} background={bg} color={fg} size={size} />
  );
}
