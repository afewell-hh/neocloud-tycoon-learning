import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {test} from 'node:test'
import {runInNewContext} from 'node:vm'
import {parseAllDocuments} from 'yaml'
import {chromium} from 'playwright-core'

const root = new URL('../docs/entry/transfer/', import.meta.url)
const read = file => readFileSync(new URL(file, root), 'utf8')
const load = () => runInNewContext(read('records.js') + '\n;({shifts, answer, attachments})')

test('each shift changes the Kite hosts and independently exercises both sides of handover', () => {
  const {shifts, answer, attachments} = load()
  assert.equal(shifts.length, 3)
  assert.equal(answer(shifts[0].files[0]), 'seek')
  for (const [i, shift] of shifts.entries()) {
    const docs = parseAllDocuments(attachments(shift)).map(doc => doc.toJS())
    assert.equal(docs.length, 2)
    for (const [role, host] of [['workers',shift.worker], ['service',shift.service]]) {
      const attachment = docs.find(d => d.spec.subnet === shift.network + '/' + role)
      assert.equal(attachment.kind, 'VPCAttachment')
      assert.ok(attachment.spec.connection.startsWith('server-' + host + '--'))
      if (i) assert.ok(!['03', '04'].includes(host))
    }
    if (i) {
      const [gap, pass, fail] = i === 1 ? shift.files : [shift.files[1], shift.files[0], shift.files[2]]
      assert.notEqual(gap.request, gap.event)
      assert.equal(answer(gap), 'seek')
      assert.equal(answer({...gap, event:gap.request}), 'pass')
      assert.equal(pass.request, pass.event)
      assert.equal(answer(pass), 'pass')
      assert.equal(answer({...pass, event:'other'}), 'seek')
      assert.equal(answer(fail), i === 1 ? 'outside' : 'worker')
    }
  }
})

if (process.env.TRANSFER_BROWSER) test('offline phone and desktop handovers', async () => {
  const browser = await chromium.launch(process.env.CHROME_PATH ?
    {executablePath:process.env.CHROME_PATH} : {channel:'chrome'})
  try {
    for (const [width,height] of [[360,800],[390,844],[1366,850]]) {
      const page = await browser.newPage({viewport:{width,height}, reducedMotion:'reduce'})
      const errors = []
      page.on('pageerror', error => errors.push(error.message))
      page.on('request', req => assert.equal(new URL(req.url()).protocol, 'file:'))
      await page.context().setOffline(true)
      page.setDefaultTimeout(3000)
      const fit = async () => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      const click = name => page.getByRole('button', {name}).click()
      const choose = value => page.locator('input[value="'+value+'"]').check()
      for (const shift of [1, 2]) {
        await page.goto(new URL('index.html?shift='+shift,root).href)
        await fit()
        const start = page.getByRole('button',{name:/Take over/})
        await start.focus()
        await page.keyboard.press('Enter')
        const calls = shift === 1 ? ['seek','pass','outside'] : ['pass','seek','worker']
        for (const action of calls) {
          await fit()
          const policy = await page.locator('dd').last().boundingBox()
          const question = await page.locator('legend').nth(1).boundingBox()
          assert.ok(question.y > policy.y && question.y - policy.y < 100,
            'read the policy record immediately before the request question')
          if (width === 1366) assert.ok(question.y + question.height <= height)
          await click('Check my call')
          assert.equal(await page.locator('#next').isVisible(), false)
          if (action === calls[0] || action === 'worker') {
            await choose(shift === 1 ? '10' : '11')
            await choose(action === 'seek' ? 'same' : 'different')
            await choose(action)
            await click('Check my call')
            assert.match(await page.locator('#feedback').innerText(), /workers subnet.*The service host is the intended destination\./)
            await choose(shift === 1 ? '09' : '12')
            await click('Check my call')
            assert.match(await page.locator('#feedback').innerText(), /outside ID/)
          }
          await choose(shift === 1 ? '09' : '12')
          await choose(action === 'seek' ? 'different' : 'same')
          await choose(action === 'pass' ? 'seek' : 'pass')
          await click('Check my call')
          assert.equal(await page.locator('#next').isVisible(), false)
          const hint = page.locator('#feedback')
          assert.equal(await hint.locator('strong').innerText(), 'Try again')
          const message = await hint.locator('p').innerText()
          const hintTop = (await hint.boundingBox()).y
          const submit = page.getByRole('button', {name:'Check my call'})
          const before = await submit.boundingBox()
          await choose(action)
          assert.ok(await hint.isVisible(), 'keep last hint while changing the call')
          assert.equal(await hint.locator('strong').innerText(), 'Last check')
          assert.equal(await hint.locator('p').innerText(), message)
          assert.equal((await hint.boundingBox()).y, hintTop)
          assert.equal((await submit.boundingBox()).y, before.y, 'submit target stays put')
          await click('Check my call')
          assert.ok(await page.locator('#next').isVisible())
          await fit()
          await page.locator('#next').click()
        }
        assert.ok(await page.getByRole('heading',{name:/Debrief/}).isVisible())
        await fit()
        await click('Review the example')
        await start.click()
        await page.reload()
        assert.ok(await start.isVisible())
      }
      assert.deepEqual(errors, [])
      await page.close()
    }
  } finally { await browser.close() }
})
