import {tenantCheck} from './tenant-check.mjs'
import assert from 'node:assert/strict'
import {parse} from 'yaml'

// A healthy port on a different plan must fail even with a current Agent.
// The same endpoints must get different calls one second either side of the limit.
export async function workerCheck(ctx,base){
  const p=await ctx.newPage()
  p.setDefaultTimeout(4500)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  const entry=base+'worker-check/'
  const saved=()=>p.evaluate(()=>Object.fromEntries(Object.entries(localStorage)))
  const press=selector=>p.locator(selector).press('Enter')
  const fits=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
  const text=selector=>p.locator(selector).innerText()
  const call=key=>press('[data-call="'+key+'"]')
  assert.equal((await p.goto(entry)).status(),200,'The worker check should be reachable')
  const before=await saved()
  for(const [id,port,age,choice,why] of [
    [1,'E1/18',180,'crew',/E1\/17.*E1\/18/s],
    [2,'E1/17',181,'refresh',/181 seconds/],
    [3,'E1/17',180,'test',/180 seconds/]
  ]){
    if(id>1){
      await press('[data-next]')
      await p.waitForURL(entry+'?ticket='+id)
    }
    await fits()
    assert.match(await text('[data-approved]'),new RegExp(port))
    assert.equal(await p.isVisible('[data-result]'),false)
    if(id===1)await press('[data-list]')
    else{
      const heading=p.getByRole('heading',{level:1,name:new RegExp('Ticket '+id+' of 3','i')})
      assert.ok(await p.locator('h1').evaluate(el=>el===document.activeElement),'New ticket should receive focus')
      assert.ok(await heading.isVisible())
      await p.keyboard.press('Tab')
      assert.ok(await p.locator('[data-list]').evaluate(el=>el===document.activeElement),'Next Tab should run the lookup')
      await p.keyboard.press('Enter')
    }
    for(const wrong of ['front-096','front-069']){
      await press('[data-record="'+wrong+'"]')
      const y=parse(await text('#wiring'))
      assert.notEqual(y.spec.unbundled.link.server.port,'server-24/enp2s1')
      await press('[data-use]')
      assert.match(await text('[data-feedback]'),/server-24\/enp2s1/)
      assert.equal(await p.isVisible('[data-agent]'),false)
      const feedback=await p.locator('[data-feedback]').boundingBox()
      assert.ok(feedback.y>=0&&feedback.y+feedback.height<=p.viewportSize().height,'Recovery guidance should be visible')
      await fits()
    }
    await press('[data-record="front-084"]')
    const plan=parse(await text('#wiring'))
    assert.equal(plan.metadata.name,'front-084')
    assert.equal(plan.spec.unbundled.link.server.port,'server-24/enp2s1')
    assert.equal(plan.spec.unbundled.link.switch.port,'leaf-04/E1/17')
    await press('[data-use]')
    assert.equal(await p.isVisible('[data-call="test"]'),false)
    await press('[data-agent]')
    const agent=parse(await text('#report'))
    assert.equal(agent.metadata.name,'leaf-04')
    assert.equal(await text('#heartbeat'),agent.status.lastHeartbeat.slice(11,19)+' UTC')
    assert.equal(await text('#last-seen'),await text('#heartbeat'))
    assert.equal(await text('#crew-port'),'leaf-04/'+port)
    assert.equal(await text('#requested-port'),plan.spec.unbundled.link.switch.port)
    assert.equal(agent.metadata.generation,agent.status.lastAppliedGen)
    assert.equal((Date.parse('2026-12-30T10:09:00Z')-Date.parse(agent.status.lastHeartbeat))/1000,age)
    assert.deepEqual(agent.status.state.interfaces['E1/17'],{admin:'up',oper:'up'})
    await fits()
    const wrong=choice==='test'?'crew':'test'
    const original=await text('[data-call="'+wrong+'"]')
    await call(wrong)
    assert.equal(await p.isVisible('[data-result]'),false)
    assert.ok((await text('[data-first]')).includes(original))
    assert.equal(await p.isVisible('[data-tenant-check]'),false)
    await call(choice)
    assert.equal(await p.isVisible('[data-tenant-check]'),id===3)
    assert.ok((await text('[data-first]')).includes(original))
    assert.match(await text('[data-result]'),why)
    await fits()
    assert.deepEqual(await saved(),before)
  }
  assert.equal(await p.isVisible('#finish'),true)
  await press('a[data-tenant-check]')
  await p.waitForURL(base+'tenant-check/')
  await tenantCheck(p,base)
  assert.deepEqual(await saved(),before)
  await p.goto(entry+'?ticket=3')
  await p.reload()
  assert.equal(await p.isVisible('[data-first]'),false)
  await press('[data-path]')
  await p.waitForURL(base)
  assert.deepEqual(errors,[])
  await p.close()
}
