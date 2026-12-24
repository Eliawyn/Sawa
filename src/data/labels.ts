import { useTranslation } from 'react-i18next';

import type { Schedule } from '@/calculations/movement';

import type { Category, Movement } from './model';

/** Names shown for what the database stores without text. */
export function useLabels() {
  const { t } = useTranslation();
  return {
    categoryName: (category: Pick<Category, 'name' | 'defaultKey'>) =>
      category.name ?? t(`categories.${category.defaultKey ?? 'other'}`),
    movementName: (movement: Pick<Movement, 'name'>) =>
      movement.name ?? t('categories.contribution'),
    frequency: ({ every, unit }: Pick<Schedule, 'every' | 'unit'>) =>
      t(`frequency.${unit}`, { count: every }),
  };
}
