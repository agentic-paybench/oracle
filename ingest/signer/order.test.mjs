// The served-order rule and its refusals (node --test ingest/signer/order.test.mjs).
// No dependency; no key; no network.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compareRails, orderProblems, assertServedOrder } from './order.mjs';

const served = [
  { railId: 'R6', displayName: 'Google Cloud with AP2' },
  { railId: 'R11', displayName: 'Machine Payments Protocol on Lightning' },
  { railId: 'R10', displayName: 'Machine Payments Protocol on Tempo' },
  { railId: 'R1', displayName: 'x402 on Base' },
  { railId: 'R9', displayName: 'x402 on Solana' },
  { railId: 'R2', displayName: 'x402 on Stellar' },
];

test('a list in display-name order is accepted', () => {
  assert.deepEqual(orderProblems(served), []);
  assert.doesNotThrow(() => assertServedOrder(served));
});

test('a list with two rails swapped is refused (negative control)', () => {
  const swapped = [served[1], served[0], ...served.slice(2)];
  assert.throws(() => assertServedOrder(swapped), /not in the served order/);
});

test('a tie on display name is broken by rail number compared as a number', () => {
  const tie = [{ railId: 'R2', displayName: 'Same name' }, { railId: 'R10', displayName: 'Same name' }];
  assert.ok(compareRails(tie[0], tie[1]) < 0, 'R2 sorts before R10');
  assert.doesNotThrow(() => assertServedOrder(tie));
  assert.throws(() => assertServedOrder([tie[1], tie[0]]), /not in the served order/);
  const sorted = [tie[1], tie[0]].sort(compareRails).map((r) => r.railId);
  assert.deepEqual(sorted, ['R2', 'R10']);
});

test('a rail with no display name is refused', () => {
  assert.throws(() => assertServedOrder([{ railId: 'R1' }, { railId: 'R2', displayName: 'x' }]), /no displayName/);
});

test('a duplicate entry is refused', () => {
  assert.throws(() => assertServedOrder([served[0], served[0]]), /not in the served order/);
});
