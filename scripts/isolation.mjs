import assert from 'node:assert/strict'

export async function isolationPractice(ctx, base) {
  const p=await ctx.newPage()
  const errors=[]
  p.setDefaultTimeout(4000)
  p.on('pageerror',e=>errors.push(e.message))
  const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await p.goto(base)
  const marks=()=>p.evaluate(()=>JSON.stringify(Object.entries(localStorage)))
  const before=await marks()
  await p.locator('details.practice summary').click()
  await p.locator('details.practice a[href="./isolation/"]').press('Enter')
  await p.locator('h1').waitFor()
  assert.equal(p.url(),base+'isolation/')
  await fit()
  await p.locator('main summary:visible').press('Enter')
  assert.match(await p.innerText('main details:visible'),/toward server 17/)
  await fit()
  await p.locator('[data-next]:visible').press('Enter')
  for(const [index,valid] of ['hold','pass','page','hold'].entries()){
    const active=p.locator('[data-scene]:visible')
    assert.equal(await active.getAttribute('data-scene'),String(index+1))
    for(const choice of ['hold','page','pass'].filter(c=>c!==valid)){
      await active.locator('[data-pick='+choice+']').press('Enter')
      await fit()
      assert.equal(await active.locator('[data-next]').isVisible(),false)
      assert.match(await active.locator('[role=status]').innerText(),/Try again/)
    }
    await active.locator('[data-pick='+valid+']').press('Enter')
    await fit()
    await active.locator('[data-next]').press('Enter')
  }
  await p.locator('#handoff:visible').waitFor()
  assert.equal(await p.locator("#handoff a[href*=handback]").count(),1)
  assert.equal(await marks(),before)
  await p.reload()
  await p.locator('[data-scene="0"]:visible').waitFor()
  assert.deepEqual(errors,[])
  await p.locator('main a[href="../"]:visible').first().press('Enter')
  await p.locator('#path-title').waitFor()
  assert.equal(await marks(),before)
  await p.close()
}
