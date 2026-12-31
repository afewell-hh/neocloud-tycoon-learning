const main = document.querySelector('main')
const shift = shifts[new URLSearchParams(location.search).get('shift') === '2' ? 2 : 1]

function show(html) {
  main.innerHTML = html
  main.querySelector('h1').focus({preventScroll:true})
  window.scrollTo(0,0)
}

function plan(team) {
  const {tenant, target, address, guest} = team
  const ready = tenant + ' ready'
  return `<section>
    <h2>01 &nbsp; Network plan</h2>
    <p>Each YAML block assigns one server link to a subnet, a section of the customer’s network. Find <code>/workers</code> and read the server number under <code>connection</code> in that block.</p>
    <pre><code>${attachments(team)}</code></pre>
    <h2>02 &nbsp; Service check</h2>
    <p>Both clients tried ${tenant}’s <strong>${target}</strong> service at <code>https://${address}</code>. Only the worker should get “${ready}”. The outside client, ${guest}, should time out.</p>
  </section>`
}

function records({tenant, target, guest}, {request, event, time, exposed, workerTimeout}) {
  const ready = tenant + ' ready'
  const scope = `${tenant} · ${target} · ${guest}`
  return `<dl>
      <dt>Worker reply</dt>
      <dd>${workerTimeout ? 'timeout' : ready}</dd>
      <dt>Outside attempt · ${scope}</dt>
      <dd>${request} · ${time} UTC · ${exposed ? ready : 'timeout'}</dd>
      <dt>Policy record · ${scope}</dt>
      <dd>${event} · ${time} UTC · ${exposed ? 'allow' : 'deny'}</dd>
  </dl>`
}

function example() {
  show(`<small>Service handover &nbsp; / &nbsp; Worked example</small>
    <h1 tabindex="-1">Can Kite take over?</h1>
    <p>You're the incoming network operator. Kite rents space at Northstar. The last shift verified the links and addresses. Check who can reach the service using only these records. Leave the network unchanged.</p>
    <div class="layout">
      <div>${plan(shifts[0])}${records(shifts[0], shifts[0].files[0])}</div>
      <article>
        <small>Read the evidence</small>
        <h2>Start with the worker</h2>
        <p>Server-04 is on Kite’s workers subnet. “Kite ready” shows its request worked. The plan alone can’t tell us that.</p>
        <h2>Follow the outside request</h2>
        <p>A timeout means no reply arrived. The request could have been lost before the network checked its rules.</p>
        <p>A separate observer records whether the network blocked (deny) or permitted (allow) an attempt. Match the customer, service, client, request ID and start time. Two attempts can start in the same second.</p>
        <aside><strong>Hold for evidence</strong>
          <p>The outside client guest-2 saw no reply to Q17. The denial covers Q16. Ask support for Q17’s policy record at 09:12:06 UTC.</p>
        </aside>
        <p>A matching denial would let us pass these two checks. An outside reply or a worker timeout would be a failed check to report.</p>
        <button id="start">Take over for ${shift.tenant} →</button>
      </article>
    </div>`)
  document.querySelector('#start').onclick = () => exercise(0)
}

const actions = {
  pass:'Pass · hand over this service check',
  seek:'Hold · request the missing policy record',
  outside:'Hold · report outside access to support',
  worker:'Hold · report a failed worker check'
}

function choices(name, question, options) {
  return `<fieldset><legend>${question}</legend>` + options.map(([id, label]) =>
    `<label><input required type="radio" name="${name}" value="${id}">${label}</label>`
  ).join('') + '</fieldset>'
}

function note(file) {
  const {tenant, guest, target, worker} = shift
  const {time, request, event, exposed, workerTimeout} = file
  const outcome = {
    seek:`The denial covers ${event}. Ask support for the policy record for ${request}.`,
    pass:`The policy observer confirmed a denial for ${request}. Both tested requests behaved as intended.`,
    outside:`The observer recorded an allow for ${request}. Send both readings to support to check the rule for ${guest} before handover.`,
    worker:`The denial covers ${request}. Ask support to trace server-${worker}’s request and check the service response. The cause is unknown.`
  }
  return `<strong>${actions[answer(file)]}</strong>
    <p>${tenant} · ${target} · ${time} UTC. Server-${worker} ${workerTimeout ? 'timed out' : 'received “'+tenant+' ready”'}. Outside request ${request} from ${guest} ${exposed ? 'also received “'+tenant+' ready”' : 'timed out'}. ${outcome[answer(file)]}</p>`
}

function exercise(index) {
  const {files, tenant, worker, service} = shift
  const file = files[index]
  const last = index === files.length - 1
  show(`<small>Service handover &nbsp; / &nbsp; File ${index+1} of ${files.length}</small>
    <h1 tabindex="-1">${tenant}’s shift</h1>
    <p>Decide whether to hand over this service. Treat each file as a separate shift with verified links and addresses. All records in a file come from the same day.</p>
    <div class="layout">
      ${plan(shift)}
      <article>
        <small>Decision desk</small>
        <h2>Your call</h2>
        <form>
          ${choices('host','Which server belongs to the workers subnet?', [worker, service].sort().map(id => [id, 'server-'+id]))}
          ${records(shift, file)}
          ${choices('match',`Which attempt does the policy record cover?`, [
            ['same', `This outside request (${file.request})`], ['different','A different request']
          ])}
          ${choices('call','What should the next shift do?', Object.entries(actions))}
          <button>Check my call</button>
        </form>
        <div id="feedback" tabindex="-1" hidden></div>
        <button id="next" hidden>${last ? 'Read debrief' : 'Next file'} →</button>
      </article>
    </div>`)

  const form = main.querySelector('form')
  const feedback = document.querySelector('#feedback')
  const next = document.querySelector('#next')
  form.onchange = () => {
    if (!feedback.hidden && next.hidden) feedback.querySelector('strong').textContent = 'Last check'
  }
  form.onsubmit = event => {
    event.preventDefault()
    const data = new FormData(form)
    const same = file.request === file.event
    let hint
    if (data.get('host') !== worker) {
      hint = 'Trace the /workers subnet back to its connection. The service host is the intended destination.'
    } else if (data.get('match') !== (same ? 'same' : 'different')) {
      hint = `Compare the outside ID (${file.request}) with the policy ID (${file.event}). Matching times alone cannot identify an attempt.`
    } else if (data.get('call') !== answer(file)) {
      hint = {
        pass:'The worker received the expected reply. Check whether the outside timeout has a denial for this very request.',
        seek:'A denial for another attempt leaves this timeout unexplained. Which record should support look up?',
        outside:'Read the outside reply. A client that should stay out got the same response as the worker.',
        worker:'Check the worker’s reply against the expected message. A denial for the guest only settles the outside check.'
      }[answer(file)]
    }
    if (hint) {
      feedback.innerHTML = `<strong>Try again</strong><p>${hint}</p>`
    } else {
      for (const item of form.querySelectorAll('fieldset, button')) item.hidden = true
      feedback.innerHTML = '<h2>Agreed · Shift note</h2>' + note(file)
      next.hidden = false
    }
    feedback.hidden = false
    feedback.focus()
    feedback.scrollIntoView({block:'center'})
  }
  next.onclick = () => last ? debrief() : exercise(index + 1)
}

function debrief() {
  show(`<small>Service handover &nbsp; / &nbsp; ${shift.tenant}</small>
    <h1 tabindex="-1">Debrief</h1>
    <p>YAML tells you which server should connect. The worker reply tests access. A timeout plus a matching denial tests the boundary. A pass covers only these requests, leaving other traffic, training speed and customer acceptance open.</p>
    ${shift.files.map((file,i) => `<article><small>File ${i+1}</small><div>${note(file)}</div></article>`).join('')}
    <button id="restart">Review the example</button>`)
  document.querySelector('#restart').onclick = example
}

example()
