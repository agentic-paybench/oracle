// The served order of the capability list: alphabetical by display name
// (compared in lower case, as before), ties broken by rail number compared as
// a number (R2 before R10). The order carries no performance meaning (the
// notice's fixedOrderingStatement). sign.mjs sorts with compareRails and calls
// assertServedOrder before it writes, so it refuses to write a list in any
// other order.
//
//   node ingest/signer/order.mjs <capabilities/index.json>
//
// exits 1, naming each pair out of order, when a served list is not in this order.

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export function railNumber(railId) {
  const m = /^R([0-9]+)$/.exec(String(railId));
  if (!m) throw new Error(`not a rail number: ${JSON.stringify(railId)}`);
  return Number(m[1]);
}

function displayKey(rail) {
  if (typeof rail.displayName !== 'string' || rail.displayName.length === 0) {
    throw new Error(`${rail.railId}: no displayName, so the list has no served order`);
  }
  return rail.displayName.toLowerCase();
}

export function compareRails(a, b) {
  const ka = displayKey(a);
  const kb = displayKey(b);
  if (ka < kb) return -1;
  if (ka > kb) return 1;
  return railNumber(a.railId) - railNumber(b.railId);
}

export function orderProblems(rails) {
  const problems = [];
  for (let i = 1; i < rails.length; i++) {
    if (compareRails(rails[i - 1], rails[i]) >= 0) {
      problems.push(`${rails[i - 1].railId} (${rails[i - 1].displayName}) is listed before ${rails[i].railId} (${rails[i].displayName})`);
    }
  }
  return problems;
}

export function assertServedOrder(rails) {
  const problems = orderProblems(rails);
  if (problems.length) {
    throw new Error(`refused: the list is not in the served order:\n  ${problems.join('\n  ')}`);
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const path = process.argv[2];
  if (!path) {
    console.error('usage: node ingest/signer/order.mjs <capabilities/index.json>');
    process.exit(2);
  }
  const index = JSON.parse(readFileSync(path, 'utf8'));
  try {
    assertServedOrder(index.rails);
  } catch (e) {
    console.error(`order: ${path}: ${e.message}`);
    process.exit(1);
  }
  console.log(`order: ${path}: ${index.rails.length} rails in the served order (${index.rails.map((r) => r.railId).join(', ')})`);
}
