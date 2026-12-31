const main = document.querySelector('main')
const params = new URLSearchParams(location.search)
const alternate = params.get('case') === '2'
const {crew,term,target,needed,fits} = schedule(params.get('crew'),params.get('term'))
const ceo = document.querySelector('#ceo')
ceo.href = `../index.html?crew=${crew}&term=${term}`

function show(html) {
  main.innerHTML = html
  main.querySelector('h1').focus({preventScroll:true})
  window.scrollTo(0,0)
}

function example() {
  show(`<small>Engineering &nbsp; / &nbsp; Worked example</small>
    <h1 tabindex="-1">Can the spare reach the catalog?</h1>
    <p>You’re on network duty. Lark needs eight B300 servers with eight GPUs each for one job. One worker has moved. Check its access to the catalog, where the job looks up data. Leave all switches and settings alone.</p>
    <div class="layout">
      <section>
        <small>Learn the move &nbsp; / &nbsp; Kite</small>
        <h2>Follow the worker</h2>
        <p>A worker runs part of the job. Its attachment in the YAML plan assigns a server link to a network segment called a subnet. Find <code>/workers</code> and read the <code>connection</code> above it.</p>
        <pre><code>kind: VPCAttachment
spec:
  connection:
    server-08--unbundled--leaf-02
  subnet: kite-practice/workers</code></pre>
        <p>Kite replaced server-04 with server-08 at 09:00. The crew confirmed the move. The service stayed on server-03.</p>
        <dl>
          <dt>08:55 · server-04 → model service</dt><dd>Kite ready</dd>
          <dt>09:03 · server-08 → model service</dt><dd>Kite ready</dd>
        </dl>
      </section>
      <article>
        <small>Two checks</small>
        <h2>Who got a reply?</h2>
        <p>The first reply proves the old worker had access. Even with the same destination, we need a fresh reply from the replacement. Server-08 got it at 09:03.</p>
        <h2>Who was kept out?</h2>
        <p>An outside client should time out. That means it got no reply. Its request could have been lost, so check the separate policy record for a denial.</p>
        <aside><strong>Kite · model service · guest-2</strong>
          <p>09:04 · Q17 timed out.<br>09:04 · The network denied Q17.</p>
        </aside>
        <p>Both checks pass. The customer, service, guest, time and request ID match. A denial for Q16 would leave Q17 unexplained. Repeat the guest check if that happens.</p>
        <button id="start">Take over for Lark →</button>
      </article>
    </div>`)
  document.querySelector('#start').onclick = () => exercise(false)
}

function options(name,question,rows) {
  return `<fieldset><legend>${question}</legend>` + rows.map(([value,text]) =>
    `<label><input required type="radio" name="${name}" value="${value}">${text}</label>`
  ).join('') + '</fieldset>'
}

function evidence(file) {
  const {host,time,request,event,guestTime} = file
  return `<dl>
    <dt>Worker · server-${host} · ${time} UTC</dt><dd>Lark ready</dd>
    <dt>Outside · guest-6 · ${guestTime} UTC</dt><dd>${request} · timeout</dd>
    <dt>Policy observer · guest-6 · ${guestTime} UTC</dt><dd>${event} · deny</dd>
  </dl>`
}

function exercise(retested) {
  const file = readings(alternate,retested)
  const action = call(file)
  show(`<small>Lark &nbsp; / &nbsp; Case ${alternate ? 2 : 1} &nbsp; / &nbsp; ${retested ? 'Retest' : 'Change review'}</small>
    <h1 tabindex="-1">Check the new worker</h1>
    <p>Northstar’s shift lead approved replacing server-09 with spare server-17. The crew confirmed the move, links and addresses at <strong>10:00 UTC</strong> today. The catalog stayed on server-10.</p>
    <div class="layout">
      <section>
        <small>Attachment plan &nbsp; / &nbsp; YAML excerpts</small>
        <h2>Before the move</h2>
        <pre><code>${plan('09')}</code></pre>
        <h2>After the move</h2>
        <pre><code>${plan('17')}</code></pre>
      </section>
      <article>
        <small>Today &nbsp; / &nbsp; ${retested ? 'Updated readings' : 'Supplied readings'}</small>
        <h2>Lark · catalog</h2>
        <p>Both clients targeted <code>https://10.31.10.24:9443/status</code>. Only the current worker should receive “Lark ready”.</p>
        ${evidence(file)}
        <form>
          ${options('host','Which worker needs proven access now?',
            ['09','10','17'].map(id => [id,'server-'+id]))}
          ${options('call','What’s your call?',[
            ['worker','Hold · Retest the current worker'],
            ['pass','Pass · Hand over these access checks'],
            ['guest','Hold · Repeat the guest and policy check']
          ])}
          <button>Check my call</button>
        </form>
        <div id="feedback" tabindex="-1" hidden></div>
        <button id="next" hidden>${action === 'pass' ? 'Read shift note' : 'Run simulated retest'} →</button>
      </article>
    </div>`)

  const form = main.querySelector('form')
  const feedback = document.querySelector('#feedback')
  const next = document.querySelector('#next')
  form.onchange = () => {
    if (!feedback.hidden) feedback.querySelector('strong').textContent = 'Last check'
  }
  form.onsubmit = event => {
    event.preventDefault()
    const data = new FormData(form)
    const reason = {
      worker:'The reply came from server-09 before the move. Guest-6 has a matching denial. Test server-17 against the catalog.',
      guest:`Server-17 got a fresh reply. The denial covers ${file.event}, leaving ${file.request} unexplained. Collect a new guest attempt and its policy record together.`,
      pass:`Server-17 got “Lark ready” after the move. Guest-6 timed out and the denial matches ${file.request}. Both checks are current.`
    }[action]
    const wrongHost = data.get('host') !== '17'
    if (wrongHost || data.get('call') !== action) {
      const hint = wrongHost ? 'Read the /workers connection after the move. The service host is the intended destination.' : reason
      feedback.innerHTML = `<strong>Try again</strong><p>${hint}</p>`
    } else {
      form.hidden = true
      feedback.innerHTML = `<strong>${retested ? 'Access checks passed' : 'Hold handover'}</strong><p>${reason}</p>`
      next.hidden = false
    }
    feedback.hidden = false
    feedback.focus()
    feedback.scrollIntoView({block:'center'})
  }
  next.onclick = () => retested ? debrief(file) : exercise(true)
}

function debrief(file) {
  show(`<small>Engineering &nbsp; / &nbsp; Shift note</small>
    <h1 tabindex="-1">Lark’s catalog checks passed</h1>
    <div class="layout">
      <section>
        <h2>What we can report</h2>
        <p>${alternate ? 'The first guest timeout lacked a matching denial. We repeated the guest check.' : 'The old reply covered server-09. We tested its replacement.'} After the 10:00 UTC move, server-17 reached the catalog on server-10. The network denied guest-6’s request ${file.request}.</p>
        ${evidence(file)}
        <p>This covers two requests. Performance, readiness of all 64 GPUs, customer acceptance and billing remain separate.</p>
      </section>
      <article>
        <small>CEO desk &nbsp; / &nbsp; ${crew} crew</small>
        <h2>Does the job still fit?</h2>
        <p>The crew targets hour ${target}. Lark leaves at hour 36. That leaves ${36-target} hours if the team meets its target.</p>
        <p>The ${term} job needs ${needed} hours. ${fits ? 'It fits at the target start time.' : 'The job would miss the deadline by six hours.'} The access checks alone cannot confirm a start time.</p>
        <a href="${ceo.getAttribute('href')}">Return to the CEO desk →</a>
      </article>
    </div>
    <p><a href="?crew=${crew}&amp;term=${term}&amp;case=${alternate ? 1 : 2}">Try the other case →</a></p>`)
}

example()
