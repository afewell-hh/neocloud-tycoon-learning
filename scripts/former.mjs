import assert from 'node:assert/strict'

export async function former(ctx,base){
  const page=await ctx.newPage(), errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  page.setDefaultTimeout(4000)
  const saved=()=>page.evaluate(()=>JSON.stringify(Object.entries(localStorage)))
  const step=page.locator('section[data-key]:visible')
  const press=selector=>step.locator(selector).press('Enter')
  const fit=async()=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await page.goto(base+'study/')
  const before=await saved()
  await page.locator('a[href="../former-worker/"]').press('Enter')
  await page.waitForURL(base+'former-worker/')
  await step.waitFor({state:'visible'})
  for(const [set,choices] of [['1',['escalate','pass','recheck']],['2',['pass','recheck','escalate']]]){
    await fit()
    const brief=await page.locator('main').innerText()
    assert.match(brief,/maintenance crew.*server-04.*camera images.*server-03.*approved.*spare.*server-17.*removed.*permission/is)
    assert.match(brief,/Expected after noon.*server-03.*server-17.*Active worker.*Reply.*guest-2.*Block.*another customer.*server-04.*Block.*Neither came from server-04/s)
    assert.match(await step.innerText(),/Worked example.*A2.*A1.*different attempt/s)
    assert.match(brief,/11:58.*server-04.*Kite ready.*same request.*server-03/s)
    await press('[data-next]')
    for(const [index,choice] of choices.entries()){
      assert.equal(await step.locator('h2:focus').count(),1)
      assert.match(await step.locator('[data-action=escalate]').innerText(), /Report continued access to support/)
      const evidence=await step.locator('.pair').innerText()
      if(index!==2){
        for(const wrong of choices.filter(id=>id!==choice)){
          await press('[data-action='+wrong+']')
          assert.match(await step.locator('[role=status]').innerText(),/IDs|test time|12:07/)
          assert.equal(await step.locator('aside').isVisible(),false)
        }
      }
      await press('[data-action='+choice+']')
      const note=await step.locator('aside:focus').innerText()
      assert.match(note,index===2?/Report filed.*First try/:/Report filed.*Revised/)
      assert.match(note,choice==='pass'?/other checks/:choice==='escalate'?/support/:set==='1'?/R41.*R42/:/11:58/)
      assert.equal(await step.locator('.pair').innerText(),evidence)
      assert.equal(await step.locator('.actions button:enabled').count(),0)
      await fit()
      if(index!==2)await press('[data-next]')
    }
    if(set==='1'){
      await press('aside a[href="?case=2"]')
      await page.waitForURL(base+'former-worker/?case=2')
      await step.waitFor({state:'visible'})
    }else{
      await press('aside a[href="../trace/?from=former"]')
      await page.waitForURL(base+'trace/?from=former')
      assert.equal(await page.locator('details[open]').count(),0)
      await page.goBack()
    }
  }
  await page.reload()
  assert.match(await step.innerText(),/Worked example/)
  assert.equal(await saved(),before)
  assert.deepEqual(errors,[])
  await page.close()
}
