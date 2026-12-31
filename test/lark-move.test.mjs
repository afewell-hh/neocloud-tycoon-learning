import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {test} from 'node:test'
import {runInNewContext} from 'node:vm'
import {parseAllDocuments} from 'yaml'
import {chromium} from 'playwright-core'

const root = new URL('../docs/entry/move/', import.meta.url)
const read = file => readFileSync(new URL(file, root), 'utf8')
const load = () => runInNewContext(read('records.js') + '\n;({plan, readings, call, schedule})')

test('only the worker changes between approved snapshots', () => {
  const {plan} = load()
  for (const host of ['09','17']) {
    const docs = parseAllDocuments(plan(host)).map(doc => doc.toJS())
    assert.equal(docs.length, 2)
    for (const [subnet,server] of [['workers',host],['service','10']]) {
      const row = docs.find(doc => doc.spec.subnet === 'lark-blue/'+subnet)
      assert.equal(row.kind,'VPCAttachment')
      assert.ok(row.spec.connection.startsWith('server-'+server+'--'))
    }
  }
  assert.equal(plan('09').replace('server-09','server-17'), plan('17'))
})

test('old source, old time and wrong denial each block a pass', () => {
  const {readings,call} = load()
  const old = readings(false,false)
  const other = readings(true,false)
  assert.equal(call(old),'worker')
  assert.equal(call({...old,host:'17'}),'worker')
  assert.equal(call({...old,time:'10:02'}),'worker')
  assert.equal(call({...old,host:'17',time:'10:02'}),'pass')
  assert.equal(call(other),'guest')
  assert.equal(call({...other,event:other.request}),'pass')
  for (const alternate of [true,false]) assert.equal(call(readings(alternate,true)),'pass')
})

test('require both same-day observations strictly after the move', () => {
  const {readings,call} = load()
  const valid = readings(false,true)
  for (const time of [undefined,null,'',1001,['10:01'],'9:59','09:59','10:00','10:1','10:60','24:00','11:00 UTC']) {
    assert.equal(call({...valid,time}),'worker')
    assert.equal(call({...valid,guestTime:time}),'guest')
  }
  assert.equal(call({...valid,time:'10:01',guestTime:'23:59'}),'pass')
})

test('matching missing or malformed request IDs cannot prove a denial', () => {
  const {readings,call} = load()
  const valid = readings(true,true)
  for (const id of [undefined,null,'',' ',123,['L123'],'L','L-1','X123','L123 ']) {
    assert.equal(call({...valid,request:id,event:id}),'guest')
  }
  assert.equal(call({...valid,request:undefined}),'guest')
  assert.equal(call({...valid,event:undefined}),'guest')
  assert.equal(call({...valid,request:'L1',event:'L1'}),'pass')
})

test('only a standard crew on a full term misses the window', () => {
  const {schedule} = load()
  for (const crew of ['standard','priority']) for (const term of ['short','full']) {
    const {target,needed,fits} = schedule(crew,term)
    assert.equal(target,crew === 'standard' ? 18 : 12)
    assert.equal(needed,term === 'short' ? 18 : 24)
    assert.equal(fits,crew !== 'standard' || term !== 'full')
  }
  assert.equal(schedule('x','x').crew,'priority')
  assert.equal(schedule('x','x').term,'full')
})

if (process.env.MOVE_BROWSER) test('offline shift, recovery, retest and return', async () => {
  const browser = await chromium.launch(process.env.CHROME_PATH ?
    {executablePath:process.env.CHROME_PATH} : {channel:'chrome'})
  try {
    for (const width of [320,360,390,1366]) {
      const page = await browser.newPage({viewport:{width,height:850},reducedMotion:'reduce'})
      const errors = []
      page.on('pageerror',error => errors.push(error.message))
      page.on('request',req => assert.equal(new URL(req.url()).protocol,'file:'))
      await page.context().setOffline(true)
      page.setDefaultTimeout(3000)
      const fit = async () => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      const click = name => page.getByRole('button',{name}).click()
      const choose = value => page.locator('input[value="'+value+'"]').check()
      for (const alt of [false,true]) {
        const query = alt ? 'case=2&crew=standard&term=short' : 'crew=bad&term=bad'
        const expected = alt ? 'crew=standard&term=short' : 'crew=priority&term=full'
        await page.goto(new URL('index.html?'+query,root).href)
        assert.equal(await page.locator('#ceo').getAttribute('href'),'../index.html?'+expected)
        await fit()
        const banner = page.locator('#schedule')
        const scheduleText = alt ? 'Standard crew · Target hour 18 · 18 h minimum' : 'Priority crew · Target hour 12 · 24 h minimum'
        assert.match(await page.locator('#ceo').innerText(),/fresh CEO forecast/)
        assert.match(await page.locator('main > p').innerText(),/Kite.*example.*Lark/)
        assert.equal(await banner.innerText(),scheduleText)
        assert.ok((await banner.boundingBox()).height < 32, 'one line schedule')
        await page.locator('#start').focus()
        await page.keyboard.press('Enter')
        for (const action of [alt ? 'guest' : 'worker','pass']) {
          await fit()
          assert.equal(await banner.innerText(),scheduleText)
          await click('Check my call')
          assert.equal(await page.locator('#next').isVisible(),false)
          await choose('10')
          await choose(action === 'pass' ? 'guest' : 'pass')
          await click('Check my call')
          const feedback = page.locator('#feedback')
          assert.match(await feedback.innerText(),/service host/)
          await choose('09')
          await click('Check my call')
          assert.match(await feedback.innerText(),/old worker/)
          assert.doesNotMatch(await feedback.innerText(),/service host/)
          await choose('17')
          await click('Check my call')
          assert.equal(await page.locator('#next').isVisible(),false)
          const before = await feedback.boundingBox()
          await choose(action)
          assert.match(await feedback.innerText(),/Last check/)
          assert.equal((await feedback.boundingBox()).y,before.y)
          await click('Check my call')
          if (action === 'worker') assert.match(await feedback.innerText(),/Server-09 received/)
          await page.locator('#next').click()
          if (action !== 'pass') {
            assert.match(await page.locator('h1').innerText(),/Retest complete/)
            const fresh = page.locator('dt.fresh')
            assert.equal(await fresh.count(),alt ? 2 : 1)
            assert.match(await fresh.first().innerText(),alt ? /10:05/ : /10:04/)
            const last = await page.locator('dd').last().boundingBox()
            assert.ok(last.y + last.height < 800, 'read the retest on the first phone screen')
          }
        }
        await fit()
        assert.match(await page.locator('h1').innerText(),/checks passed/)
        assert.equal(await page.locator('article a').getAttribute('href'),'../index.html?'+expected)
        const note = await page.locator('main').innerText()
        assert.match(note,/server-09’s current access remains unverified/i)
        assert.match(note,/six-hour delay/)
        assert.match(note,/fresh CEO forecast/)
        assert.match(note,/original tab/)
        assert.match(note,alt ? /all remaining hours.*at least 18/ : /requires 24 hours/)
        await page.getByRole('link',{name:/Try the other/}).click()
        assert.ok(await page.locator('form').isVisible())
        assert.match(await page.locator('dl').innerText(),alt ? /L124/ : /L208/)
        assert.equal(await page.locator('#ceo').getAttribute('href'),'../index.html?'+expected)
        await page.goBack()
        await page.reload()
        assert.ok(await page.locator('#start').isVisible())
      }
      assert.deepEqual(errors,[])
      await page.close()
    }
  } finally {await browser.close()}
})
