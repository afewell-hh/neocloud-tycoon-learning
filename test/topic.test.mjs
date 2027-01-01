import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {execFileSync} from 'node:child_process'
import topic from '../src/topic.json' with {type:'json'}
import catalog from '../src/catalog.json' with {type:'json'}

test('Learn describes the same simulation and offers one launch into the path',t=>{
  const dir=mkdtempSync(join(tmpdir(),'learn-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const file=join(dir,'Learn.html')
  execFileSync(process.execPath,['preview/learn.mjs',file,'https://example.org/game'])
  const html=readFileSync(file,'utf8')
  assert.deepEqual([...html.matchAll(/href="([^"]+)"/g)].map(m=>m[1]).filter(s=>!s.startsWith('#')),
    ['https://example.org/game/engineering/?topic=isolation'])
  assert.doesNotMatch(html,/<(?:script|form|iframe)\b/i)
  const lesson=readFileSync('src/pages/isolation.astro','utf8')
  for(const value of [topic.title,topic.level,topic.minutes+' min','10.42.0.5','10.63.0.8','10.42.0.17','TCP 443']){
    assert.ok(lesson.includes(value)&&html.includes(value),value)
  }
  assert.ok(html.includes(catalog.reduce((n,m)=>n+m.minutes,topic.minutes)+' minutes'))
})
