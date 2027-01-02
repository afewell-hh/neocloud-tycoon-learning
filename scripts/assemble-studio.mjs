// Reconstruct the two reviewed inputs without merging, checking out or running their code.
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {mkdirSync,mkdtempSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {dirname,join} from 'node:path'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'

const base='5858c210ac4a418eda4b3f76b4a3fc1c6ea450af'
const published='41c9ac8a3321630615e43037ac3dcb5fdebdf596'
const curriculum='0a72a68f44719c1f9cc938e585f10875ab80d893'
const cwd=fileURLToPath(new URL('../',import.meta.url))
const git=(...args)=>execFileSync('git',args,{cwd,maxBuffer:32*1024*1024})
const resolve=ref=>git('rev-parse','--verify','--end-of-options',ref+'^{commit}').toString().trim()
const refs=process.argv.slice(2)
assert.equal(refs.length,2,'Supply published and curriculum refs, in order')
assert.equal(resolve(refs[0]),published,'Published edition changed')
assert.equal(resolve(refs[1]),curriculum,'Curriculum changed')
assert.equal(git('merge-base',published,curriculum).toString().trim(),base)
function tree(rev){
  return new Map(git('ls-tree','-rz',rev).toString().split('\0').filter(Boolean).map(row=>{
    const match=/^100644 blob ([0-9a-f]{40})\t(.+)$/.exec(row)
    assert.ok(match,'Expected only ordinary files')
    return [match[2],match[1]]
  }))
}
const source=tree(base)
const result=new Map(source)
for(const [rev,count] of [[published,15],[curriculum,17]]){
  const branch=tree(rev)
  for(const name of source.keys())assert.ok(branch.has(name),'Deletion requires review '+name)
  let changes=0
  for(const [name,id] of branch){
    if(source.get(name)===id)continue
    assert.equal(result.get(name),source.get(name),'Overlapping edit '+name)
    result.set(name,id)
    changes++
  }
  assert.equal(changes,count)
}
assert.equal(result.size,59)
const out=mkdtempSync(join(tmpdir(),'studio-source-'))
const hash=createHash('sha256')
for(const name of [...result.keys()].sort()){
  const path=join(out,name)
  mkdirSync(dirname(path),{recursive:true})
  const data=git('cat-file','blob',result.get(name))
  writeFileSync(path,data,{flag:'wx'})
  hash.update(name+'\0'+data.length+'\0').update(data)
}
console.error('Studio source SHA-256',hash.digest('hex'))
console.log(out)
