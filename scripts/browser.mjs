import {inspect} from "./inspect.mjs"
import {handback} from "./handback.mjs"
import {isolationPractice} from "./isolation.mjs"
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const base=process.argv[2]||'http://127.0.0.1:4321/neocloud-tycoon/engineering/'
const browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
try{
 for (const width of [390,1366]){
  const ctx=await browser.newContext({viewport:{width,height:850}})
  const p=await ctx.newPage(), errors=[]
  p.setDefaultTimeout(8000)
  p.on('pageerror',e=>errors.push(e.message))
  const click=name=>p.getByRole('button',{name}).filter({visible:true}).first().click()
  const go=()=>p.locator('#job .go').first().click()
  const fit=async()=>{assert.deepEqual(errors,[]);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),p.url())}
  async function shift(early,skip=false){
    await p.locator('#task h2').waitFor()
    assert.equal(await p.locator('[data-early]:visible').count(),early?1:0)
    await p.clock.setFixedTime(new Date('2026-12-28T00:00:00Z'))
    await click('Start my first shift')
    const run=p.getByRole('button',{name:'Run kubectl get switches'})
    const command=await run.boundingBox()
    assert(command && command.y>=0 && command.y+command.height<=p.viewportSize().height,'First command in view before auto-scroll')
    for(let i=0;i<5;i++){
      await click(i===4?'Open Grafana':'Run kubectl')
      await fit()
      if(i===4)assert.match(await p.innerText('#job .go'),/Finish the switch tour/)
      await go()
    }
    await go();await click('Attach scale-out');await click('Attach 32 frontend');await go()
    assert.equal(await p.innerText('#rate'),'$0.00')
    await go()
    if(skip){
      await click('Skip the move')
      await click('Skip and collect')
      assert.equal(await p.innerText('#cash'),'$1,350,208.00')
      assert.equal(await p.locator('[data-practice=shift]:visible').count(),0)
      await click('Restart preview')
      await click('Clear and restart')
      return
    }
    await p.clock.setFixedTime(new Date('2026-12-28T01:00:00Z'));await p.reload()
    assert.equal(await p.innerText('#income'),'$1,849.60')
    await go();await click('Simulate 15');await click('Update the attachment');await go();await go()
    await p.reload()
    assert.equal(await p.innerText('#cash'),'$1,350,193.55')
    await fit()
    assert.doesNotMatch(await p.innerText('#job'),/expand the fleet|invest in smoother/)
    await p.locator('#job a[href="../"]').click()
    await p.locator('[data-practice="shift"]:visible').waitFor()
  }
  await p.goto(base);await fit()
  const active=()=>p.locator('.path a[aria-current=step]').getAttribute('href')
  assert.equal(await active(),'./connection/')
  assert.equal(await p.locator('a[href="./shift/"]:visible').count(),0)
  await p.locator('details.practice summary').click()
  await p.locator('details.practice a[href="./shift/"]').click()
  // The static practice notice can paint before the shift script arrives.
  // Wait for its first task, then check the initial rate without waiting for a value.
  await p.locator('#task h2').waitFor()
  await p.locator('[data-early]:visible').waitFor()
  assert.equal(await p.innerText('#rate'),'$0.00')
  await p.locator('[data-early] a').click()
  assert.equal(p.url(),base+'connection/')
  await p.waitForLoadState('load')
  await p.goto(base)
  await p.locator('.path a[aria-current=step]').focus()
  await p.keyboard.press('Enter')
  await p.locator('#steps button').first().waitFor()
  assert.equal(await p.locator('#steps button').count(),10)
  for(let i=0;i<10;i++){await p.locator('#steps button').nth(i).click();await fit()}
  await p.fill('#sw','scaleout-plane-a-leaf-03')
  await p.fill('#port','E1/21/2')
  await click('Check my answer')
  assert.equal(await p.locator('#complete').isVisible(),false)
  assert.equal(await p.locator('a[href="../shift/"]:visible').count(),0)
  await p.fill('#sw','scaleout-plane-b-leaf-03')
  await click('Check my answer')
  await p.locator('#complete a[href="../shift/"]').click()
  await shift(false)
  assert.equal(await p.locator('[data-practice]:visible').count(),2)
  assert.equal(await p.locator('.path a[aria-current=step]').count(),0)
  await p.locator('#next-case:visible').waitFor()
  await fit()
  // Out-of-order practice is remembered without satisfying an earlier requirement.
  await p.evaluate(()=>localStorage.clear())
  await p.goto(base+'shift/')
  await shift(true,true)
  await shift(true)
  assert.match(await p.innerText('#prior-shift'),/earlier/i)
  assert.equal(await p.locator('[data-practice]:visible').count(),1)
  assert.equal(await active(),'./connection/')
  assert.equal(await p.locator('#next-case:visible').count(),0)
  await p.locator('.path a[aria-current=step]').click()
  await p.locator('#steps button').last().click()
  await p.fill('#sw','scaleout-plane-b-leaf-03')
  await p.fill('#port','E1/21/2')
  await click('Check my answer')
  await p.locator('#complete a[href="../"]').click()
  await p.locator('#next-case:visible').waitFor()
  assert.equal(await p.locator('[data-practice]:visible').count(),2)
  await p.evaluate(()=>{
    localStorage.removeItem('nct.studio.practice.v1.shift')
    localStorage.setItem('nct.studio.practice.v0.shift','yes')
  })
  await p.reload()
  assert.equal(await active(),'./shift/')
  await isolationPractice(ctx,base)
  await handback(ctx,base)
  await inspect(ctx,base)
  await ctx.close()
  console.log('Ordered and direct paths, wrong plane, skip, reconnect, invoice, prior practice and edition mismatch',width)
 }
}finally{await browser.close()}
