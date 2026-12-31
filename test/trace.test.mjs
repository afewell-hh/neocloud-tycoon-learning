import test from 'node:test'
import assert from 'node:assert/strict'
import {workerReplies,compareWorker,current,records,accepts,samples,assess,correction,agentYaml} from '../src/trace.mjs'

test('Only the named read works, with optional extra spacing',()=>{
  for(const {command} of records){
    assert.ok(accepts('  '+command.replaceAll(' ','  '),command))
    for(const value of ['',command+' | more',command.replace('get','delete'),command.replace('17','04')+' extra'])
      assert.ok(!accepts(value,command))
  }
})

test('A stale link cannot pass even when it is up, nor can a future or unknown observation',()=>{
  for(const time of ['12:07:00','12:10:00'])assert.ok(current('2026-12-30T'+time+'Z'))
  for(const time of ['12:06:59','12:10:01','11:59:59','12:07:60'])assert.ok(!current('2026-12-30T'+time+'Z'))
  for(const value of [undefined,'','2026-12-29T12:09:00Z','bad'])assert.ok(!current(value))
})

test('Use the planned socket and its observation time for both the report and follow-up',()=>{
  const [up,old,down]=samples
  assert.deepEqual(samples.map(s=>assess(s).call),['up','new','down'])
  assert.equal(up.time,down.time)
  assert.match(agentYaml(down),/E1\/11:.*oper: up.*E1\/12:.*admin: up.*oper: down/s)
  assert.match(assess(up).report,/link up at 12:09:30 UTC.*30 seconds/)
  assert.match(assess(old).report,/link up at 12:06:30 UTC.*3 minutes 30 seconds/)
  assert.match(assess(down).report,/link down at 12:09:30 UTC.*30 seconds/)
  assert.match(assess(down).action,/server-17\/enp2s1/)
  assert.equal(assess({...down,time:old.time}).call,'new')
  const boundary=assess({...down,time:'2026-12-30T12:07:00Z'})
  assert.equal(boundary.call,'down')
  assert.match(boundary.report,/3 minutes/)
})

test('Missing or mismatched evidence cannot support a link claim',()=>{
  const sample=samples[2]
  for(const change of [{time:undefined},{time:'2026-12-30T12:10:01Z'},{name:'leaf-02'},
    {interfaces:{}},{interfaces:{'E1/11':'up'}},{interfaces:{'E1/12':'unknown'}}]){
    const result=assess({...sample,...change})
    assert.equal(result.call,'new')
    assert.doesNotMatch(result.report,/link (up|down)/)
  }
})

test('A command correction isolates the field to change',()=>{
  const cmd=records[1].command
  assert.match(correction(cmd.replace('--','-'),cmd),/double hyphens/)
  assert.match(correction(cmd.replace('connection','conection'),cmd),/type.*connection/)
  assert.match(correction(cmd.replace('get','gett'),cmd),/kubectl get/)
  assert.match(correction(cmd.slice(0,-1),cmd),/-o yaml/)
  assert.match(correction('kubectl get agent leaf-03\/E1\/12 -o yaml',records[2].command),/before the first slash/)
})

test('Only a dated reading from the planned worker interface can enter the comparison',()=>{
  const [up,other,down,old]=workerReplies
  assert.equal(assess(samples[2]).call,'down')
  assert.deepEqual(workerReplies.map(item=>compareWorker(item).call),['up','port','down','time'])
  assert.deepEqual(other,{...up,iface:'enp2s2'})
  assert.deepEqual(old,{...down,time:'2026-12-30T12:06:59Z'})
  assert.deepEqual(up,{...down,carrier:1})
  assert.match(compareWorker(up).note,/server-17\/enp2s1.*up.*12:09:45 UTC/)
  assert.match(compareWorker(down).note,/server-17\/enp2s1.*down.*12:09:45 UTC/)
  for(const change of [{host:'server-04'},{iface:''},{time:'2026-12-30T12:10:01Z'},
    {time:undefined},{carrier:null},{carrier:false},{carrier:2},{carrier:undefined}]){
    const {call,note}=compareWorker({...down,...change})
    assert.ok(!['up','down'].includes(call))
    assert.doesNotMatch(note,/reported (up|down)/)
  }
  assert.equal(compareWorker({...down,time:'2026-12-30T12:07:00Z'}).call,'down')
})
