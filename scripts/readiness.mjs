import assert from 'node:assert/strict'

export async function readiness(ctx,base){
  const p=await ctx.newPage()
  p.setDefaultTimeout(4000)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(base+'study/')
  const saved=()=>p.evaluate(()=>JSON.stringify(Object.entries(localStorage)))
  const before=await saved()
  await p.locator('a[href="../readiness/"]').press('Enter')
  await p.waitForURL(base+'readiness/')
  const stage=p.locator('section:visible')
  const press=sel=>stage.locator(sel).press('Enter')
  const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  for(const set of [
    [['12','leaf-02/E1/8','fresh'],['18','leaf-03/E1/8','test'],['26','leaf-04/E1/6','matched'],['07','leaf-01/E1/11','up']],
    [['28','leaf-04/E1/9','matched'],['14','leaf-02/E1/9','fresh'],['05','leaf-01/E1/4','up'],['19','leaf-03/E1/4','test']]
  ]){
    await fit()
    assert.match(await stage.innerText(),/Server 03/)
    const label=stage.locator('[data-ticket-set]')
    assert.equal(await label.innerText(),set[0][0]==='12'?'Ticket set 1 · Four hosts':'Ticket set 2 · Same example, new hosts')
    assert(await label.evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight))
    for(const [host,endpoint,reason] of set){
      await press('[data-next]')
      assert.equal(await stage.locator('h2').innerText(),'Server '+host)
      assert.equal(await stage.locator('code').nth(1).innerText(),endpoint)
      await fit()
      await press('form button')
      assert(await stage.locator('input:invalid').isVisible())
      const choose=(key,value)=>stage.locator('[name="'+key+'"]').selectOption(String(value))
      const action=reason==='test'?'test':'hold'
      const input=stage.locator('input')
      for(const key of ['fresh','matched','up'])await choose(key,key!==reason)
      await choose('action',action)
      if(host==='12'){
        await stage.locator('[data-end="server"]').click()
        assert.equal(await input.inputValue(),'server-12/enp2s1')
        await press('form button')
        assert.match(await stage.locator('[role=status]').innerText(),/switch end/)
        await input.fill('leaf-03/E1/8')
        assert.equal(await stage.locator('[aria-pressed=true]').count(),0)
        await press('form button')
        assert.match(await stage.locator('[role=status]').innerText(),/switch end/)
      }
      if(host==='18')await input.fill(endpoint)
      else await press('[data-end="switch"]')
      assert.equal(await input.inputValue(),endpoint)
      assert.equal(await stage.locator('[aria-pressed=true]').getAttribute('data-end'),'switch')
      if(reason!=='test'){
        await choose(reason,true)
        await press('form button')
        assert(await stage.locator('[role=status]').innerText())
        await choose(reason,false)
      }
      if(host!=='19'){
        for(const wrong of ['clear',action==='test'?'hold':'test']){
          await choose('action',wrong)
          await press('form button')
          assert.equal(await stage.locator('aside').isVisible(),false)
          assert.match(await stage.locator('[role=status]').innerText(),/Kite/)
        }
        await choose('action',action)
      }
      await press('form button')
      await stage.locator('aside').waitFor()
      assert.equal(await stage.locator('[data-end]:enabled').count(),0)
      assert.match(await stage.locator('aside h3').first().innerText(),action==='test'?/Start tests/:/Hold/)
      assert.equal(await stage.locator('[data-result]').innerText(),host==='19'?'First try':'Revised')
      await fit()
    }
    assert.equal(await stage.locator('aside li').count(),4)
    assert.equal(await stage.locator('a[href="../prove-service/"]:visible').count(),1)
    if(set[0][0]==='12'){
      await p.locator('#repeat').press('Enter')
      await p.waitForURL(base+'readiness/?set=2')
    }
  }
  await p.reload()
  await stage.locator('[data-next]').waitFor()
  assert.match(await stage.innerText(),/Server 03/)
  assert.equal(await saved(),before)
  assert.deepEqual(errors,[])
  await p.close()
}
