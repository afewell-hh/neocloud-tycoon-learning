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
  await p.goto(base);await fit()
  await p.locator('a[href="./connection/"]').focus()
  await p.keyboard.press('Enter')
  await p.locator('#steps button').first().waitFor()
  assert.equal(await p.locator('#steps button').count(),10)
  for(let i=0;i<10;i++){await p.locator('#steps button').nth(i).click();await fit()}
  await p.fill('#sw','scaleout-plane-a-leaf-03')
  await p.fill('#port','E1/21/2')
  await click('Check my answer')
  assert.equal(await p.locator('#complete').isVisible(),false)
  await p.fill('#sw','scaleout-plane-b-leaf-03')
  await click('Check my answer')
  await p.locator('#complete a[href="../shift/"]').click()
  await p.locator('#task h2').waitFor()
  await p.clock.setFixedTime(new Date('2026-12-28T00:00:00Z'))
  await click('Start my first shift')
  for(let i=0;i<5;i++){await click(i===4?'Open Grafana':'Run kubectl');await fit();await go()}
  await go();await click('Attach scale-out');await click('Attach 32 frontend');await go()
  assert.equal(await p.innerText('#rate'),'$0.00')
  await go()
  await p.clock.setFixedTime(new Date('2026-12-28T01:00:00Z'));await p.reload()
  assert.equal(await p.innerText('#income'),'$1,849.60')
  await go();await click('Simulate 15');await click('Update the attachment');await go();await go()
  await p.reload()
  assert.equal(await p.innerText('#cash'),'$1,350,193.55')
  await fit();await p.locator('.nctbar a[href="../"]').first().click()
  await p.locator('[data-practice="shift"]:visible').waitFor()
  assert.equal(await p.locator('[data-practice]:visible').count(),2)
  await fit()
  await ctx.close()
  console.log('Handover, wrong plane, shift, reconnect, invoice, two marks',width)
 }
}finally{await browser.close()}
