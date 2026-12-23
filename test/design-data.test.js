import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const ROOT = path.resolve(import.meta.dirname, '..');
const run = (f, ...a) => spawnSync(process.execPath, [path.join(ROOT, 'docs/design', f), ...a], { encoding: 'utf8' });

test('every designed puzzle is solved by the real rules', () => { const r = run('check.mjs', '--dry'); assert.equal(r.status, 0, r.stdout.slice(-400)); assert.match(r.stdout, /ALL PUZZLES VERIFIED/); });
test('every spoken line passes the line check', () => { const r = run('check-lines.mjs'); assert.equal(r.status, 0, r.stdout.slice(-400)); });
test('the night round check passes for every case', () => { const r = run('check-round.mjs'); assert.equal(r.status, 0, r.stdout.slice(-400)); });
test('the console layout check ends with only the named short fit', () => { const r = run('check-layout.mjs'); assert.match(r.stdout, /1133x744 lost-probe/); });
test('the game data is the verified data', () => {
  const a = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/design/puzzles.json'), 'utf8')); const b = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/games/starship-merit/puzzles/data.json'), 'utf8'));
  assert.deepEqual(b, a);
});
