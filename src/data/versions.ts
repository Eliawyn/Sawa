import type { IsoDate } from '@/calculations/dates';
import { startOf, type Movement } from '@/calculations/movement';
import { occurrencesBetween } from '@/calculations/occurrences';

/** Every version of the same expense: each change of amount creates one. */
export function versionsOf<M extends Movement>(movements: readonly M[], id: string): M[] {
  const found = new Set([id]);
  // Links go both ways: from an old amount to the new one, and back.
  for (let size = 0; size !== found.size; ) {
    size = found.size;
    for (const { id: own, previousId } of movements) {
      if (!previousId) continue;
      if (found.has(own)) found.add(previousId);
      else if (found.has(previousId)) found.add(own);
    }
  }
  return movements.filter((movement) => found.has(movement.id));
}

/** Versions to end today, and those to remove because nothing was ever due. */
export function planStop(
  versions: readonly Movement[],
  today: IsoDate,
): { end: string[]; remove: string[] } {
  const end: string[] = [];
  const remove: string[] = [];
  for (const version of versions) {
    if (occurrencesBetween(version, startOf(version), today).length === 0) remove.push(version.id);
    else if (!version.lastDate || version.lastDate > today) end.push(version.id);
  }
  return { end, remove };
}
