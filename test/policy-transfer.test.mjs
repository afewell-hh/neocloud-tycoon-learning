import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {parse} from 'yaml'

const read = name => readFileSync(new URL('../docs/entry/'+name+'.md', import.meta.url), 'utf8')
const sheet = () => read('policy-transfer')
const guide = () => read('policy-guide')
const yaml = text => [...text.matchAll(/```yaml\n([\s\S]*?)\n```/g)].map(m => parse(m[1]))
const rows = text => text.split('\n').filter(line => line.startsWith('| '))
  .map(line => line.split('|').slice(1,-1).map(cell => cell.trim()))

test('the shift uses the provisioned class A attachments and endpoint', () => {
  const [vpc, service, worker] = yaml(read('vpc'))
  assert.deepEqual(yaml(sheet()), [service, worker])
  assert.ok(sheet().includes('Class A'))
  for (const id of [vpc.metadata.name, vpc.metadata.uid]) assert.ok(sheet().includes(id))
  assert.match(sheet(), /outside client \*\*guest-2\*\*/)
  assert.match(sheet(), /Kite’s \*\*model\*\* service on server 03 at `10\.10\.10\.20`/)
  assert.match(sheet(), /worker should receive \*\*Kite ready\*\*/)
  for (const address of ['10.10.20.11','10.10.10.20']) {
    assert.ok(read('vpc').includes(address) && sheet().includes(address))
  }
})

test('the two independent readings agree on the assigned target but one denial belongs to another attempt', () => {
  const observations = rows(sheet())
  const clients = observations.filter(row => row.length === 5 && /^\d+$/.test(row[0]))
  const events = observations.filter(row => row.length === 7 && /^\d+$/.test(row[0]))
  assert.deepEqual(clients, [
    ['1','Kite ready','timeout','Q17','09:12:06'],
    ['2','Kite ready','timeout','Q28','09:14:03'],
    ['3','Kite ready','Kite ready','Q39','09:16:42']
  ])
  assert.deepEqual(events, clients.map(([file,,,request,time]) => [
    file, 'Kite', 'guest-2', 'model', file === '1' ? 'Q16' : request, time, file === '3' ? 'allow' : 'deny'
  ]))
})

test('the debrief distinguishes a near miss, a working control and a confirmed outside response', () => {
  const answers = rows(guide()).filter(row => /^\d+$/.test(row[0]))
  assert.deepEqual(answers.map(row => row.slice(0,2)), [
    ['1','Hold · inconclusive'], ['2','Pass'], ['3','Hold · failed']
  ])
  for (const [i, request] of ['Q17','Q28','Q39'].entries()) assert.ok(answers[i][2].includes(request))
  assert.ok(answers[0][2].includes('Q16'))
})

test('the pass cites the worker reply, the outside timeout and a matching denial', () => {
  const [, , note] = rows(guide()).find(([file]) => file === '2')
  assert.match(note, /worker.*Kite ready/i)
  assert.match(note, /Q28 (?:timed out|timeout)/i)
  const outside = note.slice(note.indexOf('Q28'))
  assert.match(outside, /\b(?:denial|denied|deny|blocked)\b/i)
  assert.doesNotMatch(outside, /\b(?:allow|allowed|permit|permitted)\b/i)
  assert.ok(note.includes('09:14:03'))
})

test('one change to the passing file can remove evidence or contradict it', () => {
  const swaps = rows(guide()).filter(row => row[0].startsWith('Change '))
  assert.deepEqual(swaps.map(([field,value,result]) => [field,value,result]), [
    ['Change tenant','Lark','Hold'],
    ['Change client','guest-3','Hold'],
    ['Change service','metrics','Hold'],
    ['Change request','Q27','Hold'],
    ['Change time','08:14:03','Hold'],
    ['Change policy record','missing','Hold'],
    ['Change action','allow','Hold'],
    ['Change outside result','Kite ready','Hold'],
    ['Change worker reply','timeout','Hold']
  ])
})

test('an allow means the rule permitted Q28 even when the outside client timed out', () => {
  const change = rows(guide()).find(([field]) => field === 'Change action')
  assert.ok(change)
  assert.match(change[3], /\b(?:permitted|allowed) Q28\b/i)
  assert.match(change[3], /\b(?:timeout|timed out)\b/i)
})
