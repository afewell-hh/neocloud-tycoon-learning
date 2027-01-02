import assert from 'node:assert/strict'

export async function handback(ctx,base){
  const p=await ctx.newPage()
  p.setDefaultTimeout(4000)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(base+'handback/')
  const marks=()=>p.evaluate(()=>JSON.stringify(Object.entries(localStorage)))
  const before=await marks()
  const section=p.locator('section:visible')
  const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await fit()
  await section.locator('[data-next]').press('Enter')
  const positions=[]
  for(const [host,action,detail] of [[24,'release','10:12:03'],[25,'attachment','09:56'],[27,'denial','10:07:03'],[29,'page','Mira']]){
    await fit()
    assert.match(await section.innerText(),new RegExp('Server '+host))
    assert.equal(await section.locator('aside:visible').count(),0)
    for(const wrong of ['release','attachment','denial','page'].filter(x=>x!==action)){
      await section.locator('[data-action='+wrong+']').press('Enter')
      assert.equal(await section.locator('[data-next]:visible').count(),0)
      assert.ok(await section.locator('[role=status]').innerText())
    }
    positions.push(await section.locator('button[data-action]').evaluateAll(
      (buttons,key)=>buttons.findIndex(b=>b.dataset.action===key),action))
    await section.locator('[data-action='+action+']').press('Enter')
    await section.locator('aside:visible').waitFor()
    assert((await section.locator('aside').innerText()).includes(detail))
    await fit()
    if(host!==29){
      const next=section.locator('[data-next]')
      assert(await next.evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight))
      await next.press('Enter')
    }
  }
  assert.notDeepEqual(positions,[0,1,2,3])
  const handoff=await section.locator('aside').innerText()
  for(const field of ['Server 29','TCP 443','UTC','Kite','10:12:01','Mira','10:12:03'])assert(handoff.includes(field))
  assert.deepEqual(await section.locator('dt').allInnerTexts(),['Server 24','Server 25','Server 27','Server 29'])
  assert.deepEqual(await section.locator('dd').allInnerTexts(),[
    'Clear this host check','Request a new attachment reading',
    'Repeat the tests with policy logging','Stop and page support'
  ])
  await p.reload()
  await section.locator('[data-next]').waitFor()
  assert.equal(await marks(),before)
  assert.deepEqual(errors,[])
  await p.close()
}
