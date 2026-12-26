import { test } from 'node:test';
import assert from 'node:assert/strict';
import { UserService } from '../dist/src/user.service.js';

test('sum cents separately for each account and reserve outgoing holds', async () => {
  const accounts = [
    {
      id: 1,
      currency: 'USD',
      incoming: [{ amount: 0.1 }, { amount: 0.2 }],
      outgoing: [
        { status: 'COMPLETED', amount: 0.1 },
        { status: 'HELD', amount: 0.05 },
      ],
    },
    { id: 2, currency: 'USD', incoming: [], outgoing: [] },
  ];
  const service = new UserService({
    user: { findFirst: async () => ({ name: 'A', accounts }) },
  });
  assert.deepEqual((await service.getUser('A')).accounts, [
    { id: 1, currency: 'USD', balance: 0.2, available: 0.15 },
    { id: 2, currency: 'USD', balance: 0, available: 0 },
  ]);
});
