import test from 'node:test'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {copyFileSync, mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {dirname, join} from 'node:path'
import {checkDirectory, combine, digest, select} from '../scripts/source-v1.mjs'

const astro = 'df6fe54c95f04c6eff5c161abc33bb5c00ed7215'
const companion = '64f848e51140a91d66ffa1756219e666611a20cd'
const packet = 'b3b2afeb1386ab8e4ba507d0d7f6fc26ce0bd595'

test('only the two reviewed inputs in order, even if another packet builds identical pages', () => {
  select([astro, companion])
  for (const args of [[astro], [companion, astro], [astro, packet], [astro, companion, packet]]) {
    assert.throws(() => select(args), /Expected Astro and companion/)
  }
})

test('accept disjoint additions and edits but refuse deletions and shared edits', () => {
  const fork = new Map([['base', '1']])
  const app = new Map([['base', '2']])
  const labs = new Map([...fork, ['move', '3']])
  assert.deepEqual([...combine(fork, app, labs)], [['base','2'], ['move','3']])
  assert.throws(() => combine(fork, app, new Map()), /Deletion/)
  assert.throws(() => combine(fork, app, app), /Overlap/)
  assert.throws(() => combine(fork, labs, labs), /Overlap/)
})

test('source identity covers sorted paths, bytes and material outside the site', () => {
  const file = ['docs/entry/move/index.html', Buffer.from('A')]
  const guide = ['docs/director.md', Buffer.from('B')]
  const canonical = digest(new Map([file, guide]))
  assert.equal(digest(new Map([guide, file])), canonical)
  for (const rows of [
    [guide], [file, guide, ['docs/northstar-day2-handover/index.html', Buffer.from('C')]],
    [file, [guide[0], Buffer.from('C')]], [file, ['docs/other.md', guide[1]]]
  ]) assert.notEqual(digest(new Map(rows)), canonical)
})

test('name a planted extra and a missing beginner exercise even at the same file count', t => {
  const root = mkdtempSync(join(tmpdir(), 'studio-control-'))
  t.after(() => rmSync(root, {recursive:true, force:true}))
  const inventory = readFileSync(new URL('../scripts/source-v1.sha256', import.meta.url), 'utf8')
  const missing = 'docs/entry/move/index.html'
  for (const line of inventory.trimEnd().split('\n')) {
    const name = line.split(' ')[2]
    if (name === missing) continue
    mkdirSync(dirname(join(root, name)), {recursive:true})
    writeFileSync(join(root, name), 'dummy')
  }
  writeFileSync(join(root, 'foreign.html'), 'extra')
  assert.throws(() => checkDirectory(root), /Unexpected source file foreign.html/)
  rmSync(join(root, 'foreign.html'))
  assert.throws(() => checkDirectory(root), /Omitted companion file docs\/entry\/move\/index.html/)
  writeFileSync(join(root, missing), 'dummy')
  assert.throws(() => checkDirectory(root), /Changed file/)
})

test('a changed origin alone cannot relabel an omitted companion exercise', t => {
  const root = mkdtempSync(join(tmpdir(), 'studio-origin-'))
  t.after(() => rmSync(root, {recursive:true, force:true}))
  const script = join(root, 'source-v1.mjs')
  copyFileSync(new URL('../scripts/source-v1.mjs', import.meta.url), script)
  const original = readFileSync(new URL('../scripts/source-v1.sha256', import.meta.url), 'utf8')
  const changed = original.replace(' companion docs/entry/move/index.html', ' astro docs/entry/move/index.html')
  assert.notEqual(changed, original)
  writeFileSync(join(root, 'source-v1.sha256'), changed)
  const empty = join(root, 'empty')
  mkdirSync(empty)
  const result = spawnSync(process.execPath, [script, '--check', empty], {encoding:'utf8'})
  assert.equal(result.status, 1)
  assert.match(result.stderr, /Inventory metadata changed/)
})
