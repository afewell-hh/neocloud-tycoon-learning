import assert from 'node:assert/strict'

export async function service(ctx,base){
  const page=await ctx.newPage()
  page.setDefaultTimeout(4000)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  const fit=async()=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  const saved=()=>page.evaluate(()=>JSON.stringify(Object.entries(localStorage)))
  await page.goto(base+'study/')
  const before=await saved()
  await page.locator('a[href="../prove-service/"]').press('Enter')
  const step=page.locator('section:visible')
  const press=selector=>step.locator(selector).press('Enter')
  for(const [index,rows] of [
    [
      ['09','source','blocked','hold'],
      ['12','verified','blocked','pass'],
      ['10','verified','unknown','hold'],
      ['14','verified','exposed','escalate'],
      ['11','lease','blocked','hold']
    ],[
      ['15','verified','unknown','hold'],
      ['13','lease','blocked','hold'],
      ['16','verified','exposed','escalate'],
      ['17','verified','blocked','pass'],
      ['18','source','blocked','hold']
    ]
  ].entries()){
    await page.waitForURL(base+'prove-service/'+(index?'?set=2':''))
    await step.locator('[data-set-label]').filter({hasText:'Set '+(index+1)}).waitFor()
    const brief=await page.locator('main').innerText()
    assert.match(brief,/Northstar Compute.*network operator.*Kite Robotics/s)
    assert.match(brief,/new batch.*workers.*servers.*jobs/s)
    const intro=brief.split('guest-2')[0]
    assert.match(intro,/share.*network equipment.*tenant isolation/is)
    assert.match(intro,/test team.*same request.*another customer/is)
    assert.match(brief,/guest-2.*network should block/is)
    assert.match(brief,/server-04.*should get a reply.*guest-2.*should be blocked.*server-03/is)
    assert.match(brief,/before address translation/i)
    assert.match(brief,/observed.*decision.*Q28/s)
    assert.match(brief,/Kite has asked for two checks/i)
    assert.match(brief,/review the recorded results/i)
    assert.match(brief,/five independent tickets.*use only the evidence in this ticket/is)
    await press('summary')
    assert.match(await step.locator('details').innerText(),/server-04--unbundled--leaf-02/)
    await fit()
    await press('summary')
    for(const [host,worker,guest,action] of rows){
      await press('[data-next]')
      assert.equal(await page.locator('figure [data-worker]').innerText(),'server-'+host)
      assert.match(await page.locator('figcaption').innerText(),/Expected access for ticket/)
      assert.match(await step.locator('h2:focus').innerText(),new RegExp('server-'+host))
      assert.match(await step.locator('header').innerText(),/Assigned worker.*server-\d+.*Service destination · server-03/s)
      assert.match(await step.locator('article h3').first().innerText(),/records confirm the assigned worker’s access/)
      assert.match(await step.innerText(),/Test source.*sent the request/s)
      assert.match(await step.innerText(),/observed decision/i)
      await fit()
      if(host==='18'){
        assert.match(await step.innerText(),/server-18.*10\.10\.20\.45.*server-08.*10\.10\.20\.45/s)
        await press('summary')
        assert.match(await step.locator('details').innerText(),/server-18--unbundled--leaf-03/)
        await press('summary')
      }
      const submit=()=>press('.decision button')
      const choose=(name,value)=>step.locator('[name='+name+']').selectOption(value)
      await submit()
      assert.equal(await step.locator('select:invalid').count(),3)
      await choose('worker',worker)
      await choose('guest',guest)
      await choose('action',action)
      assert(await step.locator('select').evaluateAll(selects=>selects.every(select=>{
        const ctx=document.createElement('canvas').getContext('2d')
        ctx.font=getComputedStyle(select).font
        return ctx.measureText(select.selectedOptions[0].text).width<=select.clientWidth-40
      })), 'Selected findings must fit without clipping')
      const revise=action!=='pass'||index===1
      if(revise){
        for(const [name,correct,wrong] of [
          ['worker',worker,worker==='verified'?'source':'verified'],
          ['guest',guest,guest==='blocked'?'unknown':'blocked'],
          ['action',action,action==='pass'?'hold':'pass']
        ]){
          await choose(name,wrong)
          await submit()
          assert.equal(await step.locator('aside').isVisible(),false)
          const hint=step.locator('[role=status]')
          assert.match(await hint.innerText(),/Last check/)
          if(name==='action'){
            const text=await hint.innerText()
            assert.deepEqual(await step.locator('select').evaluateAll(fields=>fields.map(f=>f.value)),[worker,guest,wrong])
            if(action!=='escalate')assert.doesNotMatch(text,/escalat/i)
            if(host==='15')assert.match(text,/Q81.*timed out.*denial.*Q82/)
            if(guest==='exposed')assert.match(text,/guest-2.*Kite ready/i)
            if(worker==='lease')assert.match(text,/lease/i)
            if(worker==='source')assert.match(text,/test source/i)
            if(action==='pass')assert.match(text,/worker.*guest.*denial/i)
          }
          await choose(name,correct)
          assert.match(await hint.innerText(),/Last check/)
          await fit()
        }
      }
      await submit()
      assert.equal(await step.locator('aside:focus').count(),1)
      assert.equal(await step.locator('select:enabled').count(),0)
      assert.equal(await step.locator('[data-result]').innerText(),'Report filed · '+(revise?'Revised':'First try'))
      await fit()
    }
    assert.equal(await step.locator('aside li').count(),5)
    assert.equal(await saved(),before)
    if(!index)await page.locator('#repeat').press('Enter')
  }
  await page.reload()
  await step.locator('[data-set-label]').filter({hasText:'Set 2'}).waitFor()
  assert.equal(await page.locator('aside li').count(),0)
  assert.equal(await saved(),before)
  assert.deepEqual(errors,[])
  await page.close()
}
