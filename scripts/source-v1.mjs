// Studio #54. Reproduce the source behind Pages 5dc4aa4, without a checkout or merge.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {dirname, join} from 'node:path'
import {fileURLToPath} from 'node:url'

const base = '5858c210ac4a418eda4b3f76b4a3fc1c6ea450af'
const astro = 'df6fe54c95f04c6eff5c161abc33bb5c00ed7215'
const companion = '64f848e51140a91d66ffa1756219e666611a20cd'
const inventoryHash = 'a5dad6487c5b7fdc7fe454b05fef8b78d61f955166eedb96db5fc98b878bd3ab'
const expected = '86bcd6012c04c3631839fc936eb8c5e38edd7017bcc3f26bf3b3d5a200911c75'

export function select(args) {
  assert.deepEqual(args, [astro, companion], 'Expected Astro and companion commit IDs for v1, in order')
}

export function combine(fork, ...branches) {
  const result = new Map(fork)
  for (const branch of branches) {
    for (const name of fork.keys()) assert.ok(branch.has(name), 'Deletion of '+name)
    for (const [name, id] of branch) {
      if (fork.get(name) === id) continue
      assert.equal(result.get(name), fork.get(name), 'Overlap on '+name)
      result.set(name, id)
    }
  }
  return result
}

export function digest(files) {
  const hash = createHash('sha256')
  for (const name of [...files.keys()].sort()) {
    const bytes = files.get(name)
    hash.update(name+'\0'+bytes.length+'\0').update(bytes)
  }
  return hash.digest('hex')
}

function verify(files) {
  const inventory = readFileSync(new URL('./source-v1.sha256', import.meta.url))
  assert.equal(createHash('sha256').update(inventory).digest('hex'), inventoryHash, 'Inventory metadata changed')
  const paths = new Map()
  for (const line of inventory.toString('utf8').trimEnd().split('\n')) {
    const [hash, owner, name] = line.split(' ')
    paths.set(name, {hash, owner})
  }
  assert.equal(paths.size, 107)
  for (const name of files.keys()) assert.ok(paths.has(name), 'Unexpected source file '+name)
  for (const [name, {owner}] of paths) assert.ok(files.has(name), 'Omitted '+owner+' file '+name)
  for (const [name, bytes] of files) {
    assert.equal(createHash('sha256').update(bytes).digest('hex'), paths.get(name).hash, 'Changed file '+name)
  }
  assert.equal(digest(files), expected, 'Source inventory changed')
}

function git(...args) {
  return execFileSync('git', ['--no-replace-objects', ...args], {
    cwd: fileURLToPath(new URL('../', import.meta.url)), maxBuffer: 32*1024*1024
  })
}

function tree(commit) {
  const files = new Map()
  for (const row of git('ls-tree', '-rz', commit).toString().split('\0').filter(Boolean)) {
    const entry = /^100644 blob ([a-f0-9]{40})\t(.+)$/.exec(row)
    assert.ok(entry && !files.has(entry[2]), 'Expected unique ordinary files')
    files.set(entry[2], entry[1])
  }
  return files
}

function inspect(root, prefix = '', files = new Map()) {
  const dir = join(root, prefix)
  assert.ok(lstatSync(dir).isDirectory(), 'Expected a source directory')
  for (const item of readdirSync(dir, {withFileTypes:true})) {
    const name = prefix + item.name
    if (item.isDirectory()) inspect(root, name+'/', files)
    else {
      assert.ok(item.isFile(), 'Expected ordinary file '+name)
      files.set(name, readFileSync(join(root, name)))
    }
  }
  return files
}

export function checkDirectory(root) {
  verify(inspect(root))
}

function assemble(args) {
  select(args)
  assert.equal(git('merge-base', astro, companion).toString().trim(), base)
  const ids = combine(tree(base), tree(astro), tree(companion))
  const files = new Map()
  for (const [name, id] of ids) files.set(name, git('cat-file', 'blob', id))
  verify(files)
  const root = mkdtempSync(join(tmpdir(), 'studio-v1-'))
  for (const [name, bytes] of files) {
    const path = join(root, name)
    mkdirSync(dirname(path), {recursive:true})
    writeFileSync(path, bytes, {flag:'wx'})
  }
  checkDirectory(root)
  console.log(root)
}

if (import.meta.main) {
  const args = process.argv.slice(2)
  if (args[0] === '--check' && args.length === 2) {
    checkDirectory(args[1])
    console.log('107 source files verified', expected)
  } else assemble(args)
}
