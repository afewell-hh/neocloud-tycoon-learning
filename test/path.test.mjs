import {test} from 'node:test'
import assert from 'node:assert/strict'
import {keys, nextStep} from '../src/path.mjs'
import catalog from '../src/catalog.json' with {type:'json'}

test('only the first missing practice or decision is offered',()=>{
  for(let bits=0;bits<16;bits++){
    const saved=new Map(Object.values(keys).map((key,i)=>[key,bits&(1<<i)?'yes':'no']))
    assert.equal(nextStep(k=>saved.get(k)),!(bits&1)?'connection':!(bits&2)?'handover':!(bits&4)?'shift':!(bits&8)?'kite':'growth')
  }
})
test('early shift, older editions and settlement alone cannot move the story',()=>{
  for(const entry of catalog)assert.equal(keys[entry.id],'nct.studio.practice.v'+entry.edition+'.'+entry.id)
  const saved=new Map([['nct.studio.practice.v0.connection','yes'],[keys.shift,'yes']])
  const step=()=>nextStep(k=>saved.get(k))
  assert.equal(step(),'connection')
  saved.set(keys.connection,'yes')
  assert.equal(step(),'handover')
  saved.set(keys.handover,'yes')
  assert.equal(step(),'kite')
  saved.delete(keys.shift)
  saved.set('nct.engineering.shift.v1','{"step":10}')
  saved.set('nct.studio.practice.v0.shift','yes')
  saved.set(keys.kite,'yes')
  assert.equal(step(),'shift')
})
