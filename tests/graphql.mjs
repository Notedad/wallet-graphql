import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8');
const examples = [...readme.matchAll(/```json\s+([\s\S]*?)```/g)].map(
  (m) => JSON.parse(m[1]).data.user,
);
assert.deepEqual(
  examples.map((u) => u.name),
  ['Alice', 'Bob', 'Charlie'],
);

for (const expected of [...examples, { name: 'Dave', accounts: [] }, null]) {
  const name = expected?.name ?? 'Unknown';
  test(name, async () => {
    const response = await fetch(
      `http://127.0.0.1:${process.env.WALLET_PORT ?? 3000}/graphql`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query:
            'query ($name: String!) { user(name: $name) { name accounts { id currency balance available } } }',
          variables: { name },
        }),
      },
    );
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { data: { user: expected } });
  });
}
