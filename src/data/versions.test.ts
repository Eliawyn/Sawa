import { movement } from '@/calculations/example.fixture';

import { planStop, versionsOf } from './versions';

const chain = [
  movement({ id: 'a', lastDate: '2027-01-31' }),
  movement({ id: 'b', previousId: 'a', validFrom: '2027-02-01', lastDate: '2027-03-31' }),
  movement({ id: 'c', previousId: 'b', validFrom: '2027-04-01' }),
];
const other = movement({ id: 'other' });

test.each(['a', 'b', 'c'])('finds every version from %s', (id) => {
  const ids = versionsOf([chain[2], other, chain[0], chain[1]], id).map((version) => version.id);
  expect(ids.sort()).toEqual(['a', 'b', 'c']);
});

test('stopping ends the current version, removes the coming ones and keeps the past', () => {
  expect(planStop(chain, '2027-02-15')).toEqual({ end: ['b'], remove: ['c'] });
});

test('stopping before the first payment removes the expense', () => {
  expect(planStop([movement({ firstDate: '2027-02-01' })], '2027-01-15')).toEqual({
    end: [],
    remove: ['movement'],
  });
});
