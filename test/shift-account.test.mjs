import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'

// A browser global with no clock, page, timers or storage attached.
const window={}
runInNewContext(readFileSync('public/shift/account.js','utf8'),{window,Date:undefined})
const {key,project}=window.NorthstarShiftV1
const hour=3600000, now=Date.UTC(2026,11,28)
const fresh=Object.freeze({step:0,view:0,tourPlan:2,started:null,jump:0,down:null,fix:null,last:0,day:0,extra:null,history:[],lastDrill:-1})
const signed={...fresh,step:6,view:4,started:now}
const incident=Object.freeze({...signed,step:7,down:hour,jump:hour})
const rates=a=>[a.rate,a.total,a.collected]

test('one shift, four returns, independent of prior practice marks',()=>{
 assert.equal(key,'nct.engineering.shift.v1')
 const interrupted=project(incident,now+hour/4)
 assert.equal(interrupted.short,true)
 assert.equal(interrupted.lost,hour/4)
 assert.deepEqual(rates(interrupted),[179180,229755,0])
 const relief=project(incident,now+hour)
 assert.equal(relief.step,7)
 assert.equal(relief.short,false)
 assert.equal(relief.covered,true)
 assert.deepEqual(rates(relief),[184960,364140,0])
 const paid=Object.freeze({...incident,step:10,fix:2*hour,last:730*hour,jump:729*hour})
 assert.deepEqual(rates(project(paid,now+hour)),[0,135015020,135015020])
 assert.equal(project(fresh,now).earning,false)
 assert.deepEqual(rates(project(fresh,now)),[0,0,0])
})

test('settlement is capped, including a move left open, a retest, and a skipped move',()=>{
 const expiry=project(incident,now+729*hour)
 assert.equal(expiry.end,true)
 assert.equal(expiry.earning,false)
 assert.equal(expiry.short,false)
 assert.equal(expiry.t,730*hour)
 assert.deepEqual(rates(expiry),[0,135015020,135015020])
 assert.deepEqual(rates(project({...incident,jump:731*hour},now)),rates(expiry))
 const repaired={...incident,step:9,fix:hour*1.25}
 assert.deepEqual(rates(project(repaired,now+hour*800)),[0,135019355,135019355])
 assert.deepEqual(rates(project({...signed,step:10,jump:730*hour},now)),[0,135020800,135020800])
})

test('clock rollback preserves the last checkpoint and pre-tour saves still work',()=>{
 const legacy={...incident,last:hour*1.25}
 delete legacy.tourPlan
 const a=project(legacy,now-hour)
 assert.equal(a.t,legacy.last)
 assert.deepEqual(rates(a),[179180,229755,0])
 assert.ok(project({...fresh,step:3,draft:{connection:'host-23-front',subnet:'kite/staging'}},now))
})

test('refuse malformed or incompatible states instead of forecasting a fictional payment',()=>{
 for(const save of [null,[],{},123,'', {step:10},
  {...signed,version:2},{...signed,day:NaN},{...signed,started:null},{...signed,started:'0'},
  {...signed,step:10},{...signed,step:5},{...fresh,last:1},{...fresh,jump:1},
  {...signed,step:7},{...signed,step:9},{...signed,fix:hour},{...signed,step:11},
  {...incident,step:6},{...incident,jump:-1},{...incident,jump:Infinity},{...incident,last:731*hour},
  {...incident,down:2*hour},{...incident,fix:hour},{...incident,step:9,fix:0},
  {...incident,step:9,fix:2*hour},{...incident,step:9,fix:3*hour,jump:4*hour},
  {...fresh,tourPlan:7},{...fresh,view:-1},{...fresh,history:'bad'},{...fresh,extra:8}])
  assert.equal(project(save,now),null,JSON.stringify(save))
 assert.equal(project(fresh,NaN),null)
})
