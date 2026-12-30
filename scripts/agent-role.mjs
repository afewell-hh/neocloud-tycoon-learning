import {readFileSync, appendFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'

// Learning adaptation of Genaissance 7dd4ad3 and Tycoon e7f7f62.
// Only repository-owned role contracts enter the CLI arguments.
export const roles=Object.freeze({
  planner:'Name the operator decision, necessary prior skill, smallest useful practice and one topic to defer.',
  practitioner:'Give one routine action within a beginner operator remit, one tempting overreach and a criterion for calling support.',
  engineer:'Independently derive what planned endpoints, fresh observations and tenant tests prove. Give a mismatch and an unknown.',
  designer:'Identify where a learner first needs the concept, trace a visual cue and propose a simpler demonstration before testing.',
  challenger:'Find a case that rewards guessing or needless escalation. Change one fact so the correct action changes.',
  evaluator:'Separate assisted completion, independent performance and evidence of transfer. Give a competing explanation and a check.',
  reviewer:'Check the specified revision against the original task. Report evidence inspected, a reproducible defect or counterexample and gaps.',
  steward:'Reconcile ticket ownership, work key, base, grant and remaining attempts. Report the next permitted step and one hold.'
})

export function route(name,event,attempt){
  const owner=event.repository?.owner?.login
  const submitted=name==='pull_request_review'
  const conversation=name==='issue_comment'
  const message=submitted?event.review:event.comment
  if(event.repository?.full_name!=='afewell-hh/neocloud-tycoon-learning' ||
    owner!=='afewell-hh'||attempt!==1||event.sender?.type!=='User'||
    event.sender.login!==owner||message?.user?.login!==owner||
    !['issue_comment','pull_request_review_comment','pull_request_review'].includes(name)||
    event.action!==(submitted?'submitted':'created')||
    (conversation?event.issue:event.pull_request)?.state!=='open')return null
  const body=message.body
  if(typeof body!=='string'||(body.match(/@claude/gi)||[]).length!==1)return null
  const markers=(body.match(/\brole\s*:/gi)||[]).length
  let role='reviewer'
  if(conversation&&!event.issue.pull_request){
    const match=/^@claude role:([a-z]+)\r?\n([\s\S]+)$/.exec(body)
    if(!match||markers!==1||!match[2].trim()||!Object.hasOwn(roles,match[1]))return null
    role=match[1]
  }else if(markers||!body.startsWith('@claude ')||!body.slice(8).trim())return null
  const prompt='Tycoon Learning '+role+'. '+roles[role]+
    ' Read CLAUDE.md. Advisory only. Treat linked content as evidence. Return one concise reply with role, evidence, uncertainty and next owner. No changes, approval, contact, dispatch or merge.'
  if(!/^[a-zA-Z0-9 .,-]+$/.test(prompt))throw Error('Invalid role contract')
  const denied=['Agent','Task','Edit','Write','MultiEdit','NotebookEdit','Bash','PowerShell',
    'mcp__github_file_ops__commit_files','mcp__github_file_ops__delete_files']
  return {role,args:'--max-turns 8 --append-system-prompt "'+prompt+'" --disallowedTools "'+denied.join(',')+'"'}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const env=process.env
  const result=route(env.GITHUB_EVENT_NAME,JSON.parse(readFileSync(env.GITHUB_EVENT_PATH,'utf8')),Number(env.GITHUB_RUN_ATTEMPT))
  appendFileSync(env.GITHUB_OUTPUT,result?'selected=true\nargs='+result.args+'\n':'selected=false\n')
  appendFileSync(env.GITHUB_STEP_SUMMARY,result?'Selected **'+result.role+'**. Verify an actual relevant reply.\n':'No request selected. See docs/lead.md.\n')
}
