import assert from 'node:assert/strict'

export async function trace(ctx,base,width){
  const page=await ctx.newPage(), errors=[]
  page.on('pageerror',error=>{
    errors.push(error.message)
    console.error('Trace page error',page.url(),error)
  })
  page.setDefaultTimeout(4000)
  if(width===390)await page.setViewportSize({width:320,height:680})
  const fit=async()=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth &&
    Array.from(document.querySelectorAll('pre')).every(node=>node.scrollWidth<=node.clientWidth)))
  const saved=()=>page.evaluate(()=>JSON.stringify(Object.entries(localStorage)))
  await page.goto(base+'study/')
  const before=await saved()
  await page.locator('a[href="../trace/"]').press('Enter')
  await page.waitForURL(base+'trace/')
  assert.match(await page.innerText('main'),/maintenance ticket.*server-17.*VPCAttachment.*virtual private cloud/is)
  for(const [index,call] of ['up','new','down'].entries()){
    if(index)await page.waitForURL(base+'trace/?case='+(index+1))
    await page.locator('#start').waitFor({state:'visible'})
    await fit()
    assert.equal(await page.isVisible('#ticket-purpose'),index===2)
    if(index===2)assert.match(await page.innerText('#ticket-purpose'),/technician.*port.*Kite.*service/i)
    assert.equal(await page.locator('details[open]').count(),1)
    assert.equal(await page.locator('article:visible').count(),0)
    assert.equal(await page.locator('#report:visible').count(),0)
    await page.locator('#start').press('Enter')
    assert.equal(await page.locator('textarea:focus').count(),1)
    assert.ok(await page.locator('textarea:focus').evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight))
    for(const [i,lookup] of ['vpcattachment kite-worker','connection server-17--unbundled--leaf-03','agent leaf-03'].entries()){
      const form=page.locator('form:visible')
      const field=form.locator('textarea')
      const command='kubectl get '+lookup+' -o yaml'
      await field.fill(command+' extra')
      await field.press('Enter')
      assert.match(await form.innerText(),/extra text/)
      if(index===2){
        const typo=[command.replace('vpcattachment','vpcattchment'),command.replace('--','-'),command.replace('leaf-03','leaf-03/E1/12')][i]
        await field.fill(typo)
        await field.press('Enter')
        assert.match(await form.innerText(),[/type vpcattachment/,/double hyphens/,/before the first slash/][i])
        assert.equal(await page.locator('#report:visible').count(),0)
      }
      if(index)await field.fill(command)
      else await form.locator('.help').press('Enter')
      assert.equal(await field.inputValue(),command)
      await field.press('Enter')
      assert.equal(await page.locator('#start:visible').count(),0)
      const record=page.locator('article:focus')
      if(i<2){
        const name=record.locator('pre .connection-name')
        assert.equal(await name.count(),1)
        assert.equal(await name.textContent(),'server-17--unbundled--leaf-03')
        assert.ok(await name.evaluate(el=>el.clientHeight<=Math.ceil(parseFloat(getComputedStyle(el).lineHeight))))
        assert.match(await record.locator('pre').textContent(),/(connection|name): server-17--unbundled--leaf-03\n/)
      }
      assert.match(await record.innerText(),[/kite-practice\/workers/,/leaf-03\/E1\/12/,index===1?/12:06:30Z/:/12:09:30Z/][i])
      if(i===2){
        const stamp=record.locator('pre time')
        assert.equal(await stamp.count(),1)
        assert.ok(await stamp.evaluate(el=>el.getClientRects().length===1))
        assert.match(await record.locator('pre').textContent(),/lastHeartbeat: "2026-12-30T12:\d\d:30Z"\n/)
      }
      await fit()
    }
    const plan=page.locator('#report details').first()
    assert.equal(await plan.count(),1)
    await plan.locator('summary').press('Enter')
    assert.equal(await plan.locator('pre').innerText(),await page.locator('article pre').nth(1).innerText())
    await fit()
    await plan.locator('summary').press('Enter')
    const agent=page.locator('#report details').nth(1)
    assert.equal(await agent.count(),1)
    await agent.locator('summary').press('Enter')
    assert.equal(await agent.locator('pre').textContent(),await page.locator('article pre').nth(2).textContent())
    await fit()
    await agent.locator('summary').press('Enter')
    const port=page.locator('#report input')
    const choose=id=>page.locator('[data-call='+id+']').press('Enter')
    await port.fill('server-17/enp2s1')
    await choose(call)
    assert.match(await page.innerText('#hint'),/switch/)
    await port.fill('leaf-03/E1/11')
    await choose(call)
    assert.match(await page.innerText('#hint'),/Connection/)
    assert.equal(await page.locator('#next:visible').count(),0)
    await port.fill('leaf-03/E1/12')
    for(const wrong of ['up','new','down'].filter(id=>id!==call)){
      await choose(wrong)
      assert.match(await page.innerText('#hint'),index===1?/12:07:00/:/oper/)
      assert.equal(await page.locator('aside:visible').count(),0)
    }
    await choose(call)
    const observation=[/link up at 12:09:30 UTC/,/link up at 12:06:30 UTC/,/link down at 12:09:30 UTC/][index]
    assert.match(await page.innerText('#next:focus #finding'),observation)
    await fit()
    for(const wrong of ['up','new','down'].filter(id=>id!==call)){
      await page.locator('[data-action='+wrong+']').press('Enter')
      assert.match(await page.innerText('#next [role=status]'),[/without another check/,/too old/,/which end/i][index])
      assert.equal(await page.locator('aside:visible').count(),0)
    }
    await page.locator('[data-action='+call+']').press('Enter')
    assert.match(await page.innerText('aside:focus'),observation)
    assert.match(await page.innerText('#action'),[/No repeat reading/,/fresh port observation/,/server-17\/enp2s1/][index])
    assert.match(await page.innerText('aside'),/customer impact remain unverified/)
    assert.match(await page.innerText('aside .cable'),/server-17.*enp2s1.*leaf-03.*E1\/12/s)
    await fit()
    assert.equal(await page.locator('#worker:visible').count(),0)
    assert.equal(await page.locator('#open-check:visible').count(),0)
    if(index<2){
      assert.equal(await page.locator('#reply:visible').count(),0)
      await page.locator('aside a').press('Enter')
      continue
    }
    await page.locator('#reply').press('Enter')
    for(const [n,answer] of ['up','port','down','time'].entries()){
      const worker=page.locator('#worker')
      assert.equal(await page.locator('#worker:focus').count(),1)
      assert.match(await worker.innerText(),/support.*server-17\/enp2s1.*leaf-03\/E1\/12.*down.*12:09:30 UTC/is)
      assert.match(await worker.innerText(),n===3?/12:06:59 UTC/:/12:09:45 UTC/)
      assert.equal(await worker.locator('pre').textContent(),'$ cat /sys/class/net/'+(n===1?'enp2s2':'enp2s1')+'/carrier\n'+(n<2?1:0))
      assert.equal(await page.locator('#draft:visible').count(),0)
      await fit()
      for(const wrong of ['up','port','down','time'].filter(value=>value!==answer)){
        await page.locator('[data-worker='+wrong+']').press('Enter')
        assert.match(await worker.locator('[role=status]').innerText(),[/carrier/,/enp2s2/,/carrier/,/12:07:00/][n])
        assert.equal(await page.locator('#draft:visible').count(),0)
      }
      await page.locator('[data-worker='+answer+']').press('Enter')
      const draft=await page.innerText('#draft:focus')
      assert.match(draft,n%2?/Follow-up for the technician/:/Draft for network support/)
      assert.match(draft,/leaf-03\/E1\/12.*down.*12:09:30 UTC/s)
      assert.match(draft,[/up.*12:09:45 UTC/,/enp2s2.*enp2s1/,/down.*12:09:45 UTC/,/12:06:59.*enp2s1/][n])
      await fit()
      assert.equal(await page.locator('#draft a[href="../"]:visible').count(),1)
      assert.equal(await page.locator('#draft a[href="../../"]:visible').count(),1)
      assert.match(draft,/Northstar.*Kite’s offer/s)
      if(n%2===0){
        assert.match(draft,/fresh.*server-17.*server-03.*training.*practice.*cash/is)
        assert.equal(await page.locator('#draft a[href="../prove-service/"]:visible').count(),1)
        assert.match(draft,/Separate practice.*other workers/is)
      }else assert.equal(await page.locator('#draft a[href="../prove-service/"]:visible').count(),0)
      if(n===0)assert.match(draft,/15 seconds apart/)
      if(n===1||n===3)assert.match(await page.innerText('#another'),/follow-up/)
      assert.equal(await page.locator('#open-check:visible').count(),n%2?0:1)
      assert.equal(await page.locator('#service:visible').count(),0)
      if(n%2===0){
        assert.match(draft,/test team.*Review the service check/is)
        for(const target of ['#open-check','.return','.path-link']){
          await page.keyboard.press('Tab')
          assert.equal(await page.locator('#draft '+target+':focus').count(),1)
        }
        await page.keyboard.press('Shift+Tab')
        await page.keyboard.press('Shift+Tab')
        await page.keyboard.press('Enter')
        const chooseCheck=id=>page.locator('[data-check='+id+']').press('Enter')
        const answers=['ready','timeout','repeat','repeat','repeat','repeat','repeat']
        for(const [i,correct] of answers.entries()){
          const check=await page.innerText('#service:focus')
          assert.match(check,/alternate version.*ticket/i)
          assert.match(check,/12:06.*Kite ready.*12:10:00.*12:10:30/s)
          assert.match(check,[/12:10:10.*Kite ready/s,/12:10:10.*timeout/s,/12:06:00/,/10\.10\.20\.11/,/10\.10\.10\.21/,/12:10:31/,/server-04/][i])
          const requested='server-17/enp2s1 · 10.10.20.42'
          const address='https://10.10.10.20:8443/ready'
          const pairs=page.locator('#capture .pair')
          assert.equal(await pairs.count(),5)
          assert.deepEqual(await pairs.locator('dl').evaluateAll(lists=>lists.map(list=>
            document.getElementById(list.getAttribute('aria-labelledby'))?.textContent)),
            ['Time (UTC)','Assigned worker','Address lease','Request source','Destination'])
          assert.deepEqual(await pairs.locator('.expected').allTextContents(),
            ['12:10:00 – 12:10:30',requested,requested,requested,address])
          assert.deepEqual(await pairs.locator('.observed').allTextContents(),[
            i===2?'12:06:00':i===5?'12:10:31':'12:10:10',requested,
            i===3?'server-17/enp2s1 · 10.10.20.11':requested,
            i===6?'server-04/enp2s1 · 10.10.20.11':requested,
            i===4?'https://10.10.10.21:8443/ready':address
          ])
          assert.ok(await pairs.evaluateAll(rows=>rows.every(el=>{
            const box=el.getBoundingClientRect()
            return box.height<innerHeight && el.scrollWidth<=el.clientWidth
          })))
          assert.equal(await page.innerText('#check-hint'),'')
          assert.equal(await page.isVisible('#kite-reply'),false)
          await fit()
          for(const wrong of ['ready','repeat','timeout'].filter(id=>id!==correct)){
            await chooseCheck(wrong)
            assert.ok(await page.innerText('#check-hint'))
            assert.equal(await page.locator('#outcome:visible').count(),0)
          }
          await chooseCheck(correct)
          assert.deepEqual(errors,[],`Service report ${i+1} · ${correct}`)
          const outcome=await page.innerText('#outcome:focus')
          assert.match(outcome,[/Kite ready/,/Escalate/,/12:06:00/,/lease/,/destination/,/12:10:31/,/source/][i])
          assert.match(outcome,/12:09:30.*12:09:45/s)
          const reply=await page.innerText('#kite-reply')
          assert.match(reply,correct==='ready'?/12:10:10 UTC.*Kite ready/:correct==='timeout'?/12:10:10 UTC.*timed out/:/fresh check/)
          if(correct!=='ready')assert.doesNotMatch(reply,/Kite ready/)
          assert.match(outcome,/Draft for Kite.*not sent/is)
          assert.equal(await page.locator('#draft .return:visible').count(),1)
          await fit()
          if(i<answers.length-1)await page.locator('#retry-check').press('Enter')
        }
      }
      if(n<3)await page.locator('#another').press('Enter')
    }
  }
  await page.goto(base+'trace/?from=former')
  assert.equal(await page.locator('details[open]').count(),0)
  assert.equal(await page.locator('article:visible').count(),0)
  assert.equal(await saved(),before)
  assert.deepEqual(errors,[])
  await page.close()
}
