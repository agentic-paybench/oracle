// Validate the served capability data against the vendored shared contract 1.0 (contract commit 52ef2d46)
// with Ajv, configured as the contract's own runner (runners/run_ajv.mjs) configures it.
//
//   node contract/validate.mjs <capabilities folder>
//
// Same checks and same output as contract/validate.py, one JSON line per file, {"file", "leaves", "shape",
// "valid"}, so the two can be compared line for line. Ajv runs with its default strictness, every error
// collected and formats not enforced (validateFormats: false), by the contract's rule; $anchor is declared
// as a keyword because Ajv's strict mode otherwise refuses it at compile time. Exits 1 when any file is refused.

import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import Ajv2020 from 'ajv/dist/2020.js';

const HERE = dirname(fileURLToPath(import.meta.url));
const SCHEMAS = join(HERE, '1.0');
const BASE = 'https://everydayai.link/schema/contract/1.0/';
const COMBINING = new Set(['allOf', 'anyOf', 'oneOf', 'if', 'then', 'else', '$ref', '$dynamicRef']);

const readJson = (path) => JSON.parse(readFileSync(path, 'utf-8'));

function load() {
  const ajv = new Ajv2020({ allErrors: true, strictTypes: false, validateFormats: false });
  ajv.addKeyword('$anchor');
  for (const name of readdirSync(SCHEMAS).filter((n) => n.endsWith('.schema.json')).sort()) {
    ajv.addSchema(readJson(join(SCHEMAS, name)));
  }
  return ajv;
}

function payload(path) {
  const envelope = readJson(path);
  const jwt = envelope.id.split('data:application/vc+jwt,')[1];
  return JSON.parse(Buffer.from(jwt.split('.')[1], 'base64url').toString('utf-8'));
}

export function check(folder) {
  const ajv = load();
  const validators = {
    'capability-list': ajv.compile({ $ref: BASE + 'capability-list' }),
    capability: ajv.compile({ $ref: BASE + 'capability' }),
  };
  const targets = [['index.json', 'capability-list', readJson(join(folder, 'index.json'))]];
  for (const name of readdirSync(folder).filter((n) => n.endsWith('.vc.json')).sort()) {
    targets.push([name, 'capability', payload(join(folder, name))]);
  }
  return targets.map(([file, shape, instance]) => {
    const validate = validators[shape];
    validate(instance);
    const found = new Map();
    for (const error of validate.errors ?? []) {
      if (!COMBINING.has(error.keyword)) found.set(`${error.instancePath}\u0000${error.keyword}`, [error.instancePath, error.keyword]);
    }
    if (shape === 'capability-list' && Array.isArray(instance.rails)) {
      const ids = instance.rails.filter((r) => r && typeof r === 'object' && !Array.isArray(r)).map((r) => r.railId);
      if (new Set(ids).size !== ids.length) found.set('/rails\u0000uniqueRailId', ['/rails', 'uniqueRailId']);
    }
    const leaves = [...found.values()].sort((a, b) => (a[0] + '\u0000' + a[1] < b[0] + '\u0000' + b[1] ? -1 : 1));
    return { file, leaves, shape, valid: leaves.length === 0 };
  });
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  if (process.argv.length !== 3) {
    console.error('usage: node contract/validate.mjs <capabilities folder>');
    process.exit(2);
  }
  let results;
  try {
    results = check(process.argv[2]);
  } catch (e) {
    // a file that cannot be read or decoded is not a refusal: the check did not run
    console.error(`validate.mjs: ${e.name}: ${e.message}`);
    process.exit(3);
  }
  for (const r of results) console.log(JSON.stringify({ file: r.file, leaves: r.leaves, shape: r.shape, valid: r.valid }));
  process.exit(results.every((r) => r.valid) ? 0 : 1);
}
