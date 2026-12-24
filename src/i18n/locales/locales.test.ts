import en from './en.json';
import fr from './fr.json';

const PLURAL_SUFFIX = /(_ordinal)?_(zero|one|two|few|many|other)$/;

/** Maps each key to its variables. Plural forms count as one key: languages do not have the same ones. */
function collect(node: object, prefix = '', found = new Map<string, Set<string>>()) {
  for (const [key, value] of Object.entries(node)) {
    if (typeof value === 'object') {
      collect(value, `${prefix}${key}.`, found);
      continue;
    }
    const name = `${prefix}${key.replace(PLURAL_SUFFIX, '')}`;
    const variables = found.get(name) ?? new Set<string>();
    for (const match of String(value).matchAll(/{{\s*(\w+)/g)) variables.add(match[1]);
    found.set(name, variables);
  }
  return found;
}

const toObject = (translations: object) =>
  Object.fromEntries(
    [...collect(translations)].map(([key, variables]) => [key, [...variables].sort()]).sort(),
  );

test('both languages have the same keys and variables', () => {
  expect(toObject(fr)).toEqual(toObject(en));
});

test('no text is empty', () => {
  const texts = (node: object): string[] =>
    Object.values(node).flatMap((value) => (typeof value === 'object' ? texts(value) : [value]));
  for (const text of [...texts(en), ...texts(fr)]) expect(text.trim()).not.toBe('');
});
