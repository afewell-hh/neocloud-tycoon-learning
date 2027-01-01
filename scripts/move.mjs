import assert from 'node:assert/strict'

export async function move(ctx,base){
  const page=await ctx.newPage(), errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  page.setDefaultTimeout(4000)
  const saved=()=>page.evaluate(()=>JSON.stringify(Object.entries(localStorage)))
  const step=page.locator('section[data-key]:visible')
  const press=selector=>step.locator(selector).press('Enter')
  const fit=async()=>{
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    assert(await page.locator('pre').evaluateAll(blocks=>blocks.every(block=>{
      const lineHeight=parseFloat(getComputedStyle(block).lineHeight)
      return block.clientHeight<=lineHeight*5+1
    })), 'Attachment lines should stay intact')
  }
  await page.goto(base+'study/')
  const before=await saved()
  await page.locator('a[href="../worker-move/"]').press('Enter')
  await page.waitForURL(base+'worker-move/')
  await step.waitFor({state:'visible'})
  for(const [id,hint,source,request] of [
    ['worker',/Test source/,/11:58.*server-04/s,'Q218'],
    ['guest',/guest IDs/,/12:02.*server-17/s,'Q235']
  ]){
    await fit()
    const brief=await page.locator('main').innerText()
    assert.match(brief,/report both access checks.*Kite Robotics.*worker, a server.*server-03.*server-04.*server-17/is)
    const intro=brief.split('guest-2')[0]
    assert.match(intro,/share.*network equipment.*tenant isolation/is)
    assert.match(intro,/test team.*same request.*another customer/is)
    assert.match(brief,/guest-2.*network should block/is)
    assert.match(brief,/before and after.*Kite decides when to send images/is)
    assert.match(await page.locator('figure').innerText(),/server-04.*12:00 UTC.*server-17.*Same service throughout.*server-03/s)
    assert.match(await step.innerText(),/server-04.*11:58.*Q210/s)
    await press('[data-next]')
    assert.equal(await step.locator('h2:focus').count(),1)
    assert.match(await step.innerText(),/Assigned worker · server-17.*Service destination · server-03/s)
    assert.match(await step.innerText(),/Report received after noon/)
    assert.match(await step.innerText(),source)
    await fit()
    for(const wrong of ['pass',id==='worker'?'guest':'worker']){
      await press('[data-action='+wrong+']')
      assert.match(await step.locator('[role=status]').innerText(),hint)
      assert.equal(await step.locator('aside').isVisible(),false)
    }
    await press('[data-action='+id+']')
    assert.match(await step.locator('aside:focus').innerText(),/Report on hold · Revised/)
    await press('aside [data-next]')
    assert.match(await step.innerText(),/New check at 12:06/)
    await press('[data-action='+id+']')
    assert.equal(await step.locator('aside').isVisible(),false)
    await press('[data-action=pass]')
    assert.match(await step.locator('aside:focus').innerText(),new RegExp('Report filed.*server-17.*server-03.*'+request,'is'))
    assert.equal(await step.locator('.actions button:enabled').count(),0)
    await fit()
    if(id==='worker'){
      await press('aside a[href="?case=2"]')
      await page.waitForURL(base+'worker-move/?case=2')
      await step.waitFor({state:'visible'})
    }else{
      await press('aside a[href="../former-worker/"]')
      await page.waitForURL(base+'former-worker/')
      await page.goBack()
    }
  }
  await page.reload()
  assert.match(await step.innerText(),/Worked example/)
  assert.equal(await saved(),before)
  await page.goto(base+'prove-service/')
  await page.locator('footer a[href="../worker-move/"]').press('Enter')
  await page.waitForURL(base+'worker-move/')
  assert.deepEqual(errors,[])
  await page.close()
}
