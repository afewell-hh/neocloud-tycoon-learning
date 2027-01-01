import assert from 'node:assert/strict'
import {keys} from '../src/path.mjs'
import topic from '../src/topic.json' with {type:'json'}

export async function learnArrival(browser,base,width){
  const ctx=await browser.newContext({viewport:{width,height:820}})
  const p=await ctx.newPage(), errors=[]
  ctx.setDefaultTimeout(6000)
  p.on('pageerror',e=>errors.push(e.message))
  const entry=base+'?topic='+topic.id
  const goal=async visible=>assert.equal(await p.isVisible('#topic-goal'),visible)
  const saved=()=>p.evaluate(()=>({...localStorage}))
  const choose=id=>p.locator('#'+id).press('Enter')
  try{
    // The shift can render before the path decides whether a warning applies.
    const delayed=await browser.newPage()
    delayed.setDefaultTimeout(6000)
    let release
    const gate=new Promise(resolve=>{release=resolve})
    await delayed.route('**/_astro/*.js',async route=>{await gate;await route.continue()})
    try{
      await delayed.goto(base+'shift/?study=1',{waitUntil:'commit'})
      await delayed.locator('#task h2').waitFor()
      assert.equal(await delayed.isVisible('[data-early]'),false)
    }finally{release()}
    await delayed.waitForLoadState('load')
    assert.equal(await delayed.isVisible('[data-early]'),false)
    await delayed.close()
    await p.goto(entry)
    await goal(true)
    assert.equal(p.url(),base)
    assert.match(await p.innerText('#topic-goal'),/out\. First.*server 21.*online\. After/)
    assert.ok(await p.locator('[data-step=connection] a').evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight))
    assert.ok(await p.isVisible('[data-step=connection]'))
    assert.deepEqual(await saved(),{})
    await p.reload()
    await goal(true)
    await choose('leave-topic')
    await p.reload()
    await goal(false)
    await p.goto(entry)
    const other=await ctx.newPage()
    await other.goto(base)
    assert.equal(await other.isVisible('#topic-goal'),false)
    const mark=k=>other.evaluate(key=>localStorage.setItem(key,'yes'),k)
    await mark(keys.connection)
    await p.locator('[data-step=handover]').waitFor()
    assert.equal(await p.isVisible('#setup'),false)
    assert.match(await p.innerText('#topic-goal'),/out\. After/)
    await goal(true)
    await p.locator('[data-decision=handover]').press('Enter')
    await p.locator('[data-step=shift] a').press('Enter')
    await p.waitForURL(base+'shift/')
    await p.locator('.nctbar a[data-return]').first().press('Enter')
    await p.waitForURL(base)
    await goal(true)
    await mark(keys.shift)
    await p.locator('[data-step=kite]').waitFor()
    assert.equal(await p.isVisible('#open-topic'),false)
    await mark(keys.kite)
    await p.locator('#open-topic').waitFor()
    assert.equal(p.url(),base)
    const before=await saved()
    await choose('open-topic')
    await p.waitForURL(base+'isolation/')
    assert.deepEqual(await saved(),before)
    assert.match(await p.innerText('main'),/separate practice case/)
    await p.goBack()
    await goal(false)
    for(const query of ['?topic=https://example.invalid/','?topic=isolation&topic=unknown']){
      await p.goto(base+query)
      await goal(false)
      assert.equal(p.url(),base+query)
    }
    await p.goto(entry)
    await p.waitForURL(base+'isolation/')
    assert.deepEqual(await saved(),before)
    await p.addInitScript(()=>{
      for(const name of ['localStorage','sessionStorage'])
        Object.defineProperty(window,name,{get(){throw new DOMException('Blocked','SecurityError')}})
    })
    await p.goto(entry)
    await p.locator('[data-unsaved]:visible').waitFor()
    await goal(true)
    assert.equal(await p.isVisible('#topic-storage'),true)
    assert.ok(await p.isVisible('[data-step=connection]'))
    assert.deepEqual(errors,[])
  }finally{await ctx.close()}
}
