import {readFileSync,writeFileSync,existsSync,cpSync,mkdirSync} from 'node:fs'
import {resolve,join} from 'node:path'
import {execFileSync} from 'node:child_process'
if(!process.argv[2])throw Error('Supply a detached, clean Pages checkout.')
const cwd=resolve(process.argv[2])
const git=(...args)=>execFileSync('git',args,{cwd,encoding:'utf8'}).trim()
if(git('branch','--show-current')||git('status','--porcelain')||git('rev-parse','HEAD')!==git('rev-parse','origin/gh-pages'))throw Error('Expected detached clean origin/gh-pages')
const path=join(cwd,'index.html')
const html=readFileSync(path,'utf8')
const marker='<button id="tryTopology">'
if(!html.includes('id="startEngineer"')||!html.includes(marker))throw Error('Review new campaign opening')
const target=join(cwd,'engineering')
if(existsSync(target)&&!existsSync(join(target,'studio-version.txt')))throw Error('Unknown engineering owner')
const link='<p><a href="engineering/" style="color:#85ebc6;font-weight:650">Engineering path →</a> Follow a GPU connection and bring Kite online. <small>Separate practice save</small></p>'
mkdirSync(target,{recursive:true})
cpSync('dist',target,{recursive:true})
writeFileSync(join(target,'studio-version.txt'),execFileSync('git',['rev-parse','HEAD']))
if(!html.includes('href="engineering/"'))writeFileSync(path,html.replace(marker,link+'\n  '+marker))
console.log('Staged only. Inspect for obsolete assets and test the whole site before pushing.')
