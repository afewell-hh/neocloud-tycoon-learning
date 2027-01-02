import assert from 'node:assert/strict'

// Keep the same timeout while changing just the supporting evidence.
export async function tenantCheck(p,base){
  const read=selector=>p.locator(selector).innerText()
  const act=name=>p.locator('[data-action="'+name+'"]').press('Enter')
  async function fits(){
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
    assert(await p.locator('main button:visible').evaluateAll(nodes=>nodes.every(node=>node.offsetHeight>=44)))
    for(const [id,rule] of [['kite','allow'],['other','block'],['control','allow']]){
      assert.equal((await read('#'+id+' .rule')).replace(/\s+/g,' '),'Should '+rule)
      assert.match(await read('#'+id+' .result'),/^Observed\s+(Timeout|Verified reply)|^Pending/)
    }
  }
  async function retry(name,hint){
    const before=await read('#evidence')
    await act(name)
    assert.equal(await read('#evidence'),before)
    assert.match(await read('#hint'),hint)
    const box=await p.locator('#hint').boundingBox()
    assert.ok(box.y>=0&&box.y+box.height<=p.viewportSize().height)
    await fits()
  }
  assert.match(await read('#other'),/Timeout/)
  assert.match(await read('#control'),/Pending/)
  await retry('pass',/control/)
  await act('control')
  assert.match(await read('#control'),/Timeout/)
  await retry('pass',/inconclusive/)
  await act('repeat')
  assert.match(await read('#control'),/Verified reply/)
  assert.match(await read('#other'),/Timeout/)
  await retry('pass',/policy/)
  await act('inspect')
  assert.match(await read('#guide'),/verified reply.*test data/i)
  assert.match(await read('#policy'),/DENY.*10:16:03.*10\.63\.0\.8.*10\.42\.0\.24.*TCP 443/s)
  assert.match(await read('#other'),/10:16:03/)
  await retry('escalate',/reply/)
  await act('pass')
  assert.match(await read('#note'),/only/)
  await fits()
  await act('transfer')
  assert.match(await read('#policy'),/No matching/)
  assert.match(await read('#control'),/Verified reply/)
  assert.match(await read('#other'),/Timeout/)
  await retry('pass',/control/)
  await act('hold')
  await act('next')
  assert.match(await read('#other'),/Verified reply/)
  await retry('hold',/reply/)
  await retry('pass',/reply/)
  await act('escalate')
  assert.match(await read('#note'),/support.*10:32:01.*10:32:03/s)
  await fits()
  await p.reload()
  assert.equal(await p.isVisible('[data-handoff]'),false)
  assert.match(await read('#control'),/Pending/)
  // The overview stays available even when practice returns to the active step.
  assert.equal(await p.getAttribute('a[data-return]','href'),'../')
  await p.locator('a[data-path]').press('Enter')
  await p.waitForURL(base+'#path-title')
  await p.waitForFunction(()=>document.activeElement===document.querySelector('#path-title'))
  await p.keyboard.press('Tab')
  assert.ok(await p.locator('[data-step]:visible :focus').count())
  // Plain navigation keeps the storage warning in view, above the step card.
  for(const mode of ['read','storage']){
    const blocked=await p.context().newPage()
    try{
      blocked.setDefaultTimeout(4500)
      await blocked.addInitScript(mode=>{
        const deny=()=>{throw new DOMException('Blocked','SecurityError')}
        if(mode==='storage')Object.defineProperty(window,'localStorage',{get:deny})
        else Storage.prototype.getItem=deny
      },mode)
      await blocked.goto(base+'tenant-check/')
      await blocked.locator('[data-action=control]').waitFor()
      assert.equal(await blocked.getAttribute('a[data-path]','href'),'../')
      await blocked.locator('a[data-path]').press('Enter')
      await blocked.waitForURL(base)
      const warning=blocked.locator('[data-unsaved]')
      await warning.waitFor()
      const box=await warning.boundingBox()
      assert.ok(box.y>=0 && box.y+box.height<=blocked.viewportSize().height)
    }finally{await blocked.close()}
  }
}
