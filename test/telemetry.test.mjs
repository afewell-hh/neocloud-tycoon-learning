import test from 'node:test'
import assert from 'node:assert/strict'
import {ports,query,classify,assess} from '../src/telemetry.mjs'

const outcomes=['zero','empty','stale','error','multiple','traffic']

test('The six fictional reads distinguish zero, missing, stale, failed, ambiguous and positive evidence',()=>{
  assert.deepEqual(ports,['E1/5','E1/1','E1/8','E1/12','E1/3','E1/7'])
  assert.deepEqual(ports.map(port=>classify(query(port))),outcomes)
  const [zero,empty,stale,failed,multiple,traffic]=ports.map(query)
  assert.deepEqual(empty,{switch:'leaf-01',interface:'E1/1',evaluationUTC:'12:00:00',status:'success',samples:[]})
  assert.equal(failed.status,'error')
  assert.match(failed.error,/timeout/i)
  assert.deepEqual(failed.samples,[])
  assert.equal(multiple.samples.length,2)
  assert.equal(new Set(multiple.samples.map(s=>s.collector)).size,2)
  assert.deepEqual(multiple.samples.map(s=>s.value),[0,42])
  for(const [result,port,value,age,time] of [
    [zero,'E1/5',0,25,'11:59:35'],
    [stale,'E1/8',0,180,'11:57:00'],
    [traffic,'E1/7',42,90,'11:58:30']
  ]){
    assert.equal(result.samples.length,1)
    assert.deepEqual(result.samples[0],{port,collector:'collector-a',value,age,time})
  }
})

test('The 90 second boundary applies before interpreting the value, including zero',()=>{
  const sample=query('E1/7').samples[0]
  for(const value of [0,0.01,100]){
    const read=fields=>classify({status:'success',samples:[{...sample,value,...fields}]})
    assert.equal(read({}),value===0?'zero':'traffic')
    assert.equal(read({age:91,time:'11:58:29'}),'stale')
  }
})

function reject(result){
  assert.equal(result.ok,false)
  assert.ok(result.hint)
  assert.equal(result.report,'')
}

test('Only the observed outcome on the requested port supports a scoped handoff',()=>{
  for(const [i,target] of ports.entries()){
    const result=query(target)
    for(const choice of [...outcomes,'unknown','',undefined,'healthy']){
      const answer=assess(target,target,result,choice)
      if(choice!==outcomes[i]){
        reject(answer)
        continue
      }
      assert.equal(answer.ok,true)
      assert.equal(answer.hint,'')
      assert.ok(answer.report.includes(target))
      assert.match(answer.report,/leaf-01/)
      assert.match(answer.report,/inbound/i)
      assert.match(answer.report,/12:00 UTC/)
      assert.match(answer.report,/service health remains unknown/i)
      for(const sample of result.samples)assert.ok(answer.report.includes(sample.time))
    }
    reject(assess(target,target,null,outcomes[i]))
    for(const selected of ports){
      if(selected===target)continue
      const other=query(selected)
      reject(assess(target,selected,other,classify(other)))
      reject(assess(target,target,other,classify(other)))
    }
  }
  reject(assess('E1/99','E1/99',query('E1/1'),'empty'))
})

test('Malformed evidence cannot support a handoff or silently become zero',()=>{
  const {samples}=query('E1/5')
  const altered=fields=>({...samples[0],...fields})
  const invalid=[
    null,undefined,{}, {status:'success'}, {status:'pending',samples:[]},
    {status:'success',samples:[],error:'failed'}, {status:'error',samples:[]},
    {status:'error',samples,error:'timeout'},
    ...[null,'',[],...['0',null,false,NaN,Infinity,-1,101].map(value=>altered({value})),
      altered({age:-1}),altered({age:0.5}),altered({time:'12:01:00'}),
      altered({port:''}),altered({collector:' '})].map(sample=>({status:'success',samples:[sample]})),
    {status:'success',samples:[...samples,null]},
    {status:'success',samples:[...samples,...samples]},
    {status:'success',samples:[...samples,altered({collector:'b',port:'E1/7'})]}
  ]
  for(const result of invalid){
    assert.equal(classify(result),'unknown')
    for(const choice of [...outcomes,'unknown'])reject(assess('E1/5','E1/5',result,choice))
  }
  const changed=query('E1/5')
  changed.samples[0].value=42
  reject(assess('E1/5','E1/5',changed,'traffic'))
  assert.equal(classify(query('E1/5')),'zero')
})

test('The handoff names the evidence and a next check for each case',()=>{
  const notes=[
    /0% at 11:59:35 UTC.*Check the service/,
    /No series matched.*Verify the port labels/,
    /0% reading at 11:57:00 UTC.*180 seconds old.*obtain a fresh sample/,
    /timed out.*Retry/,
    /collector-a reported 0% and collector-b reported 42%.*Confirm the intended collector/,
    /42% at 11:58:30 UTC.*Check the service/
  ]
  for(const [i,port] of ports.entries()){
    const {report}=assess(port,port,query(port),outcomes[i])
    assert.match(report,notes[i])
  }
  const result=query('E1/3')
  result.samples.reverse()
  assert.equal(assess('E1/3','E1/3',result,'multiple').ok,true)
  result.samples[0].value=0
  reject(assess('E1/3','E1/3',result,'multiple'))
})

test('Wrong switch, port or clock cannot support any ticket, even without samples',()=>{
  for(const [i,port] of ports.entries()){
    for(const fields of [{switch:'leaf-02'},{interface:'E1/99'},{evaluationUTC:'12:09:00'}]){
      reject(assess(port,port,{...query(port),...fields},outcomes[i]))
    }
  }
})
