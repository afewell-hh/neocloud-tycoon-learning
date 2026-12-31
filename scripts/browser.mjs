import {trace} from "./trace.mjs"
import {former} from "./former.mjs"
import {move} from "./move.mjs"
import {service} from "./service.mjs"
import {readiness} from "./readiness.mjs"
import {inspect} from "./inspect.mjs"
import {handback} from "./handback.mjs"
import {isolationPractice} from "./isolation.mjs"
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const base=process.argv[2]||'http://127.0.0.1:4321/neocloud-tycoon/engineering/'
const browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
try{
 const staticPage=await browser.newPage({javaScriptEnabled:false})
 staticPage.setDefaultTimeout(4000)
 for(const id of ['connection','shift']){
   await staticPage.goto(base+id+'/?study=1')
   await staticPage.locator('noscript a[href="../study/"]').press('Enter')
   await staticPage.waitForURL(base+'study/')
 }
 await staticPage.close()
 for (const width of [390,1366]){
  const ctx=await browser.newContext({viewport:{width,height:850}})
  const p=await ctx.newPage(), errors=[]
  p.setDefaultTimeout(8000)
  p.on('pageerror',e=>errors.push(e.message))
  const click=name=>p.getByRole('button',{name}).filter({visible:true}).first().click()
  const go=()=>p.locator('#job .go').first().click()
  const fit=async()=>{assert.deepEqual(errors,[]);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),p.url())}
  async function shift(early,skip=false,study=false){
    const destination=study?'../study/':'../'
    const back=p.locator('#job a[href="'+destination+'"]')
    await p.locator('#task h2').waitFor()
    assert.equal(await p.locator('[data-early]:visible').count(),early?1:0)
    const start=await p.getByRole('button',{name:'Start my first shift'}).boundingBox()
    assert(start && start.y>=0 && start.y+start.height<=800,'Shift starts above the fold')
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
      assert.match(await p.innerText('#job'),/no practice mark/)
      await click('Restart to practice the move')
      await click('Clear and restart')
      return
    }
    await p.clock.setFixedTime(new Date('2026-12-28T01:00:00Z'));await p.reload()
    assert.equal(await p.innerText('#income'),'$1,849.60')
    await go();await click('Simulate 15');await click('Update the attachment');await go()
    assert.equal(await back.isVisible(),true)
    await go()
    await p.reload()
    assert.equal(await p.innerText('#cash'),'$1,350,193.55')
    await fit()
    assert.doesNotMatch(await p.innerText('#job'),/expand the fleet|invest in smoother/)
    await back.press('Enter')
    await p.waitForURL(study?base+'study/':base)
    await p.locator('[data-practice="shift"]:visible').waitFor()
  }
  await p.goto(base);await fit()
  const active=async()=>{
    assert.equal(await p.locator('main :is(a,button):visible').count(),1)
    await fit()
    return p.locator('.path a[aria-current=step]').getAttribute('href')
  }
  const decide=async decision=>{
    assert.equal(await p.locator('main :is(a,button):visible').count(),1)
    await fit()
    await p.locator('[data-decision='+decision+']:visible').press('Enter')
    assert.equal(await p.evaluate(()=>document.activeElement.id),'path-title')
  }
  assert.equal(await active(),'./connection/')
  assert.equal(await p.locator('a[href="./shift/"]:visible').count(),0)
  await p.evaluate(()=>localStorage.setItem('company.cash','untouched'))
  const unrelated=()=>p.evaluate(()=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>k!=='nct.engineering.shift.v1')))
  const before=await unrelated()
  await p.goto(base+'study/')
  await fit()
  for(const route of ['connection/?study=1','shift/?study=1','inspect/','handback/','isolation/']){
    assert.equal(await p.locator('a[href="../'+route+'"]:visible').count(),1)
  }
  for(const id of ['connection','shift']){
    await p.locator('a[href="../'+id+'/?study=1"]').press('Enter')
    await p.waitForURL(base+id+'/?study=1')
    if(id==='shift'){
      await p.locator('#task h2').waitFor()
      assert.equal(await p.innerText('#cash'),'$0.00')
    }
    assert.equal(await p.locator('[data-early]:visible').count(),0)
    await p.locator('[aria-label="Game navigation"] a[href="../study/"]').press('Enter')
    await p.waitForURL(base+'study/')
    assert.deepEqual(await unrelated(),before)
  }
  await p.goto(base+'shift/')
  // The static practice notice can paint before the shift script arrives.
  // Wait for its first task, then check the initial rate without waiting for a value.
  await p.locator('#task h2').waitFor()
  await p.locator('[data-early]:visible').waitFor()
  assert.equal(await p.innerText('#rate'),'$0.00')
  await p.locator('[data-early] a').click()
  await p.waitForURL(base)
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
  await p.locator('#complete a[href="../"]').press('Enter')
  await p.waitForURL(base)
  await p.setViewportSize({width,height:820})
  await p.locator('[data-step=handover] summary').press('Enter')
  await p.waitForFunction(()=>{
    const box=document.querySelector('[data-step=handover] details a').getBoundingClientRect()
    return box.height>0 && box.top>=0 && box.bottom<=innerHeight
  })
  await p.keyboard.press('Tab')
  assert.equal(await p.locator(':focus').getAttribute('href'),'./readiness/')
  await p.keyboard.press('Enter')
  await p.setViewportSize({width,height:850})
  await p.waitForURL(base+'readiness/')
  await p.locator('main footer a[href="../"]').press('Enter')
  await p.waitForURL(base)
  await decide('handover')
  assert.equal(await active(),'./shift/')
  await p.locator('.path a[aria-current=step]').press('Enter')
  await shift(false)
  assert.equal(await p.locator('[data-practice]:visible').count(),2)
  assert.equal(await p.locator('.path a[aria-current=step]').count(),0)
  await decide('kite')
  assert.equal(await active(),'../#growth')
  await p.reload()
  assert.equal(await active(),'../#growth')
  // Out-of-order practice is remembered without satisfying an earlier requirement.
  await p.evaluate(()=>localStorage.clear())
  await p.goto(base+'shift/')
  await shift(true,true)
  await p.goto(base+'study/')
  await p.locator('a[href="../shift/?study=1"]').press('Enter')
  await shift(false,false,true)
  await p.locator('main a[href="../"]').press('Enter')
  await p.waitForURL(base)
  assert.match(await p.innerText('#prior-shift'),/earlier/i)
  assert.equal(await p.locator('[data-practice]:visible').count(),1)
  assert.equal(await active(),'./connection/')
  assert.equal(await p.locator('#next-case:visible').count(),0)
  await p.goto(base+'study/')
  await p.locator('a[href="../connection/?study=1"]').press('Enter')
  assert.match(await p.innerText('#top'),/10 Work order/)
  await p.getByRole('button',{name:'10 Work order'}).press('Enter')
  await p.fill('#sw','scaleout-plane-b-leaf-03')
  await p.fill('#port','E1/21/2')
  await click('Check my answer')
  await p.locator('#complete a[href="../study/"]').click()
  await p.waitForURL(base+'study/')
  await p.locator('main a[href="../"]').press('Enter')
  await p.waitForURL(base)
  assert.equal(await p.locator('[data-practice]:visible').count(),2)
  await decide('handover')
  await decide('kite')
  assert.equal(await active(),'../#growth')
  await p.evaluate(()=>{
    localStorage.removeItem('nct.studio.practice.v1.shift')
    localStorage.setItem('nct.studio.practice.v0.shift','yes')
  })
  await p.reload()
  assert.equal(await active(),'./shift/')
  await isolationPractice(ctx,base)
  await handback(ctx,base)
  await inspect(ctx,base)
  await readiness(ctx,base)
  await service(ctx,base)
  await move(ctx,base)
  await former(ctx,base)
  await trace(ctx,base,width)
  await p.addInitScript(()=>{
    Object.defineProperty(window,'localStorage',{get(){throw new DOMException('Blocked','SecurityError')}})
  })
  await p.goto(base)
  await p.locator('[data-unsaved]:visible').waitFor()
  assert.equal(await p.locator('.path a[aria-current=step]').getAttribute('href'),'./connection/')
  await p.locator('[data-unsaved] a').press('Enter')
  await p.locator('a[href="../connection/?study=1"]').press('Enter')
  await p.locator('#steps button').last().click()
  await p.fill('#sw','scaleout-plane-b-leaf-03')
  await p.fill('#port','E1/21/2')
  await click('Check my answer')
  await p.locator('#complete:visible').waitFor()
  await fit()
  await p.locator('#complete a[href="../study/"]').click()
  await p.waitForURL(base+'study/')
  await p.locator('main a[href="../"]').press('Enter')
  await p.waitForURL(base)
  assert.equal(await p.locator('.path a[aria-current=step]').getAttribute('href'),'./connection/')
  await p.goto(base+'shift/')
  await p.locator('[data-unsaved]:visible').waitFor()
  await click('Start my first shift')
  await fit()
  await ctx.close()
  console.log('Ordered, direct and study paths, wrong plane, skip, reconnect, invoice, prior practice, edition mismatch and blocked storage',width)
 }
}finally{await browser.close()}
