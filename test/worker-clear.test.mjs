import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {test} from 'node:test'
import {runInNewContext} from 'node:vm'

const source = readFileSync(new URL('../docs/entry/clear/clear.js', import.meta.url), 'utf8')
const {render} = runInNewContext(source + '\nmodule.exports', {module:{}})

function rehearse(kind) {
  const buttons = [{}, {}, {}]
  const feedback = {focus() {}}
  const host = {
    querySelectorAll: () => buttons,
    querySelector: () => feedback
  }
  const reports = []
  render(host, kind, result => reports.push(result))
  const labels = Array.from(host.innerHTML.matchAll(/<button[^>]*>([^<]+)<\/button>/g), m => m[1])
  const choose = name => buttons[labels.findIndex(label => label.includes(name))].onclick()
  return {host, reports, feedback, choose}
}

test('same post-move plan and new worker reply, different request in the denial', () => {
  const a = rehearse('uncertain').host.innerHTML
  const b = rehearse('clear').host.innerHTML
  assert.match(a, /server-17--unbundled--leaf-02\s+subnet: lark-blue\/workers/)
  assert.match(a, /server-10/)
  assert.match(a, /server-17.*Lark ready/s)
  assert.match(a, /server-09.*R42.*timeout.*R41.*deny/s)
  assert.equal(a.replace('R41', 'R42'), b)
  assert.match(rehearse('exposed').host.innerHTML, /server-09.*R42.*Lark ready.*R42.*allow/s)
})

test('guidance distinguishes a successful reply from an unexplained timeout', () => {
  const success = rehearse('exposed').host.innerHTML
  assert.match(success, /reply.*reached the catalog.*allow/s)
  assert.doesNotMatch(success, /timeout/i)
  assert.match(rehearse('uncertain').host.innerHTML, /timeout.*denial for A1 leaves A2 unexplained/s)
})

const choices = {uncertain:'Recheck', exposed:'Escalate', clear:'Pass'}
for (const [kind, answer] of Object.entries(choices)) {
  test(kind + ' allows retry and reports exactly once with evidence intact', () => {
    const {host, reports, feedback, choose} = rehearse(kind)
    const before = host.innerHTML
    for (const choice of Object.values(choices)) {
      if (choice === answer) continue
      choose(choice)
      assert.match(feedback.textContent, /Try again/)
      assert.doesNotMatch(feedback.textContent, /Report filed/)
      assert.deepEqual(reports, [])
    }
    choose(answer)
    choose(answer)
    assert.ok(feedback.textContent.startsWith('Report filed · ' + answer))
    assert.deepEqual(reports, [kind])
    assert.equal(host.innerHTML, before)
  })
}

test('no unknown case silently passes', () => {
  for (const kind of [undefined, 'other', '__proto__']) assert.throws(() => rehearse(kind), /Unknown/)
})
