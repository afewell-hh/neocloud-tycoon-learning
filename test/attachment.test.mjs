import test from 'node:test'
import assert from 'node:assert/strict'
import {tickets,reads,assess} from '../src/attachment.mjs'
import {connection,endpoint} from '../src/trace.mjs'

const ids=['context','vpc','attachments','connection','agent']
const calls=['missing','stale','test','retry']

test('Only a complete set of supporting reads can justify a call',()=>{
  const required=[ids.slice(0,4),ids,ids,['context','attachments']]
  for(const [i,ticket] of tickets.entries()){
    for(let mask=0;mask<32;mask++){
      const seen=new Set(ids.filter((id,j)=>mask & (1<<j)))
      const enough=required[i].every(id=>seen.has(id))
      for(const decision of [...calls,'']){
        const {ok,hint,report}=assess(ticket,seen,decision)
        assert.equal(ok,enough && decision===calls[i],ticket.worker+' '+mask+' '+decision)
        if(!ok){
          assert.ok(hint)
          assert.equal(report,'')
        }else{
          assert.ok(report.includes(ticket.worker))
          assert.match(report,/12:10 UTC/)
          assert.match(report,/traffic/i)
        }
      }
    }
  }
})

test('Each ticket shows the planned cable, scope and switch sample in both views',()=>{
  assert.deepEqual(tickets.map(t=>t.worker),['server-12','server-26','server-17','server-08'])
  for(const ticket of tickets){
    const records=reads(ticket)
    assert.deepEqual(records.map(r=>r.id),ids)
    assert.deepEqual(records.map(r=>r.command),[
      'kubectl config current-context','kubectl get vpc kite-practice -o yaml',
      'kubectl get vpcattachment -o yaml','kubectl get connection '+ticket.connection+' -o yaml',
      'kubectl get agent '+ticket.leaf+' -o yaml'
    ])
    for(const field of ['yaml','compact']){
      const [context,vpc,,plan,agent]=records.map(r=>r[field])
      assert.match(context,/hall-01/)
      assert.match(vpc,/kite-practice.*workers.*10\.10\.20\.0\/24/s)
      for(const value of [ticket.connection,ticket.worker+'/enp2s1',ticket.leaf+'/'+ticket.port])
        assert.ok(plan.includes(value))
      assert.ok(agent.includes(ticket.leaf) && agent.includes(ticket.port))
      assert.match(agent,/up.*up/s)
    }
  }
})

test('A complete list for other workers differs from a failed lookup',()=>{
  const [missing,stale,current,retry]=tickets
  for(const field of ['yaml','compact']){
    const list=reads(missing)[2][field]
    assert.match(list,/kite-practice\/workers/)
    assert.ok(list.includes(current.connection) && list.includes(stale.connection))
    assert.ok(!list.includes(missing.connection))
    const error=reads(retry)[2][field]
    assert.match(error,/timeout/i)
    assert.doesNotMatch(error,/items:/)
  }
  assert.match(assess(retry,new Set(ids),'retry').report,/unknown/i)
})

test('Up links with matching generations differ by one second across the age limit',()=>{
  const [,stale,current]=tickets
  assert.equal(current.connection,connection)
  assert.equal(current.leaf+'/'+current.port,endpoint)
  for(const [ticket,time] of [[stale,'12:06:59'],[current,'12:07:00']]){
    const {yaml,compact}=reads(ticket)[4]
    assert.match(yaml,/generation: (\d+).*lastAppliedGen: \1\b.*lastHeartbeat:.*admin: up.*oper: up/s)
    assert.ok(yaml.includes(time) && compact.includes(time))
  }
})

test('An unknown or altered ticket cannot establish a missing assignment',()=>{
  const ticket={...tickets[2],connection:'unlisted'}
  for(const decision of calls){
    const result=assess(ticket,new Set(ids),decision)
    assert.equal(result.ok,false)
    assert.equal(result.report,'')
  }
})
