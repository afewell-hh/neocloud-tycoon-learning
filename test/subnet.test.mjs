import test from 'node:test'
import assert from 'node:assert/strict'
import {moves,reads,notes,assess,inspectMove} from '../src/attachment.mjs'

const all=new Set(['context','vpc','connection','attachments','agent'])
const take=t=>notes(t,all).entries
const scope={context:'hall-01',namespace:'default',complete:true}
const workers='kite-practice/workers', staging='kite-practice/staging'

test('Same request, same link, one different field in the two captures',()=>{
  const [a,b]=moves
  assert.equal(a.connection,b.connection)
  const first=reads(a), second=reads(b)
  for(const view of ['yaml','compact']){
    assert.match(first[1][view],/staging/)
    assert.match(first[1][view],/workers/)
    assert.equal(first[2][view].replace(staging,workers),second[2][view])
    assert.match(first[2][view],/server-17--unbundled--leaf-03.*kite-practice\/staging/s)
  }
  assert.deepEqual(first.filter(r=>r.id!=='attachments'),second.filter(r=>r.id!=='attachments'))
  assert.equal(notes(b,new Set()).entries,undefined)
})

test('No borrowing the other worker’s subnet, even if a target row also exists',()=>{
  const [a,b]=moves, before=take(a), after=take(b)
  const old={...before.find(row=>row.connection===a.connection),name:'extra-staging'}
  for(const [entries,expected] of [[before,'conflict'],[after,'match'],[[...after,old],'conflict'],[null,'unknown'],[[],'absent']]){
    for(const rows of [entries,entries?.slice().reverse()]){
      assert.equal(inspectMove(a.connection,rows,scope).state,expected)
      for(const override of [{context:'elsewhere'},{namespace:'other'},{complete:false}]){
        assert.equal(inspectMove(a.connection,rows,{...scope,...override}).state,'unknown')
      }
    }
  }
})

test('Only the precise evidence and the right next team can close a handoff',()=>{
  for(const [i,t] of moves.entries()){
    const action=i?'test':'conflict'
    const rows=take(t)
    const record=rows.find(row=>row.connection===t.connection)
    for(const choice of ['test','missing','conflict','retry','stale']){
      for(const cite of ['absent','unknown',undefined,...rows.map(r=>r.name)]){
        const answer=assess(t,all,choice,cite)
        assert.equal(answer.ok,choice===action&&cite===record.name)
        if(!answer.ok)assert.equal(answer.report,'')
        else {
          assert.ok(answer.report.includes(record.name))
          assert.match(answer.report,/staging/)
          assert.match(answer.report,/workers/)
          assert.match(answer.report,/isolation remain unverified/)
        }
      }
    }
    for(const skip of all){
      const seen=new Set(all)
      seen.delete(skip)
      assert.equal(assess(t,seen,action,record.name).ok,!i&&skip==='agent')
    }
  }
})

test('Ask for all missing prerequisites at once but leave the subnet judgment to the learner',()=>{
  const seen=new Set(['context','attachments'])
  for(const ticket of moves){
    const advice=assess(ticket,seen,'test','kite-slot-57')
    assert.equal(advice.ok,false)
    assert.match(advice.hint,/VPC.*Connection/)
    assert.doesNotMatch(advice.hint,/staging|workers|slot-57|Agent/)
  }
})
