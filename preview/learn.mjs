import {readFileSync, writeFileSync} from 'node:fs'

const [, , output, gameBase] = process.argv
if (!output || !gameBase) throw Error('Usage: node preview/learn.mjs FILE GAME_BASE')
const base = new URL(gameBase)
const local = ['127.0.0.1','localhost','[::1]'].includes(base.hostname)
if (!(base.protocol === 'https:' || (local && base.protocol === 'http:')) ||
    base.username || base.password || base.search || base.hash) {
  throw Error('Expected an HTTPS or loopback game base without credentials, query or fragment')
}
if (!base.pathname.endsWith('/')) base.pathname += '/'
const data = name => JSON.parse(readFileSync(new URL('../src/' + name + '.json', import.meta.url), 'utf8'))
const [first, second] = data('catalog')
const topic = data('topic')
if (first.id !== 'connection' || second.id !== 'shift' ||
    topic.id !== 'isolation' || topic.edition !== 1 || topic.evidence !== 'simulation') {
  throw Error('Review the Learn example against the current engineering route')
}
const launch = new URL('engineering/', base)
launch.searchParams.set('topic', topic.id)
const esc = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const repeat = (n, draw) => Array.from({length:n}, (_,i) => draw(i)).join('')
const icon = path => `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`
const diagram = `<svg class="diagram" role="img" aria-labelledby="network desc" viewBox="0 0 500 300">
<title id="network">Expected access to server 17</title>
<desc id="desc">Kite at 10.42.0.5 should reach server 17 at 10.42.0.17 on TCP port 443. Mira at 10.63.0.8 should be blocked.</desc>
<defs>
  <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="12" cy="12" r="1.1" fill="#688698" opacity=".45"/></pattern>
  <linearGradient id="lid" x2="1" y2="1"><stop stop-color="#eeffff"/><stop offset="1" stop-color="#85b5c3"/></linearGradient>
  <linearGradient id="side"><stop stop-color="#598298"/><stop offset="1" stop-color="#2e495f"/></linearGradient>
  <g id="client" stroke="#0b2236" stroke-width="2" stroke-linejoin="round">
    <path d="M0 46 39 68 74 48 35 27Z" fill="currentColor" opacity=".2" stroke="currentColor"/>
    <path d="M0 38v5l39 22 35-20v-5" fill="url(#side)"/>
    <path d="M0 38 39 60 74 40 35 19Z" fill="url(#lid)"/>
    <path d="M6 38 38 55 53 47 21 29Z" fill="#35556b"/>
    <path d="M21 30 54 49 58 15 25 -4 20 -2Z" fill="#7299ac"/>
    <path d="M18 31 54 51 55 16 19 -3Z" fill="#0a2031" stroke="url(#lid)"/>
    <path d="M26 13l5 7-5 2m9 5 8 4" fill="none" stroke="currentColor" stroke-width="3"/>
  </g>
  <g id="rack" stroke="#092037" stroke-width="2" stroke-linejoin="round">
    <path d="M0 0v23l71 38V38Z" fill="#203b51"/>
    <path d="M71 38v23l72-38V0Z" fill="url(#side)"/>
    <path d="M0 0 71 38 143 0 72-38Z" fill="url(#lid)"/>
    <path d="M10 0 71 32 133 0 72-32Z" fill="none" stroke="#efffff" stroke-width="1"/>
    <g transform="skewY(28)">
      ${repeat(10,i=>`<path d="M${7+3*i} 6v10" stroke="#7896a9" stroke-width="1.6"/>`)}
      <path d="M45 11h9" stroke="#8bbccd" stroke-width="4"/>
      <circle cx="62" cy="11" r="3" fill="#5affcc" stroke="none"/>
    </g>
    <path d="M80 44l55-29" stroke="#243b52"/>
  </g>
</defs>
<path fill="url(#grid)" d="M0 0h500v300H0z"/>
<g fill="none" stroke-linejoin="round" stroke-width="3">
  <path d="M171 76H230l45 45h58" stroke="#65efc8"/>
  <path d="M289 114l9 7-9 7" stroke="#65efc8"/>
  <path d="M171 224H230l45-45h57" stroke="#ffae7d" stroke-dasharray="7 6"/>
  <circle cx="261" cy="193" r="13" fill="#142c40" stroke="#ffae7d"/>
  <path d="m256 188 10 10m0-10-10 10" stroke="#ffae7d"/>
</g>
<use href="#client" x="116" y="32" color="#65efc8"/>
<use href="#client" x="116" y="180" color="#ffae7d"/>
<g transform="translate(315 73)">
  <path d="M-9 97 71 140 151 97 71 54Z" fill="#63e2d0" opacity=".24"/>
  ${repeat(4,i=>`<use href="#rack" y="${(3-i)*24}"/>`)}
  <g transform="translate(71 0) scale(1 .54) rotate(45)" fill="#31576f">
    <rect width="32" height="33" x="-16" y="-16" rx="5"/>
    <path fill="#d3eff8" d="M-10-7h6V9h-4V-4h-2ZM0-7h11v3L6 9H2L7-4H0Z"/>
  </g>
</g>
<g font-family="system-ui,sans-serif" font-size="19" font-weight="650" fill="#f4faff">
  <text x="18" y="60">Kite</text><text x="18" y="208">Mira</text>
  <text x="386" y="234" text-anchor="middle">Server 17</text>
  <g font-size="16" font-family="ui-monospace,monospace" font-weight="400" fill="#bed6e5">
    <text x="18" y="85">10.42.0.5</text><text x="18" y="233">10.63.0.8</text>
    <text x="386" y="257" text-anchor="middle">10.42.0.17</text>
    <text x="386" y="278" text-anchor="middle">TCP 443</text>
    <text x="199" y="61" fill="#65efc8">ALLOW</text>
    <text x="199" y="249" fill="#ffae7d">DENY</text>
  </g>
</g></svg>`

const steps = [
  [first,first.path,'Trace a cable to the switch so you can identify the right port before handover.'],
  [second,second.path,'Connect Kite and restore access after a server move. See which clients should get through.'],
  [topic,'Optional practice','Compare the client results with the policy record. Decide when to pass, retest or escalate.']
]
writeFileSync(output, `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(topic.title)} · Hedgehog Learn</title>
<style>
*{box-sizing:border-box}
body{margin:0;background:#f9faf6;color:#102836;font:16px/1.5 system-ui,sans-serif}
header,main{width:min(1140px,90%);margin:auto}
header,header div,.meta,.meta span,figcaption,a,footer,.eyebrow{display:flex;align-items:center}
header,figcaption{justify-content:space-between}
header{padding:22px 0;border-bottom:1px solid #cbd6d5}
.logo{font-size:22px;font-weight:760;letter-spacing:-.03em;gap:9px}
.logo span{color:#087562;font-weight:530}
.context{font-size:14px;gap:12px;font-weight:580;color:#47616c}
.hero{display:grid;grid-template-columns:1fr 1.08fr;gap:6%;align-items:center;padding:clamp(36px,5vw,72px) 0}
.eyebrow,figcaption,.stage{font:700 12px/1.5 ui-monospace,monospace;letter-spacing:.08em;text-transform:uppercase;color:#087262;gap:10px}
.eyebrow:before{content:"";width:26px;height:3px;background:#129d7d}
h1,h2,h3,p{margin:0}
h1{font-size:clamp(46px,5vw,72px);line-height:1.02;letter-spacing:-.035em;max-width:12ch;margin:18px 0;font-weight:730}
p{color:#415967;text-wrap:pretty}
.lead{font-size:clamp(18px,1.5vw,21px);max-width:40ch;line-height:1.45}
.meta{gap:10px 20px;flex-wrap:wrap;margin:20px 0 28px;font-size:14px;font-weight:550}
.meta span{gap:7px}
.meta svg,footer svg{color:#087562;flex:none}
a{width:fit-content;max-width:100%;gap:20px;background:#066758;padding:15px 22px;border-radius:9px;color:white;font-weight:680;text-decoration:none;box-shadow:0 3px 0 #04483e}
a:hover{background:#034e44}
a:focus-visible{outline:3px solid #b85116;outline-offset:6px}
.note{margin-top:16px;font-size:14px;max-width:50ch}
figure{margin:0;background:#112b40;color:white;border-radius:18px;overflow:hidden;box-shadow:0 10px 24px #162c4012}
figcaption{padding:17px 22px;border-bottom:1px solid #345166;color:#81edd0;flex-wrap:wrap}
figcaption span{color:#c2d8e7;font-weight:500}
.diagram{display:block;width:100%}
figure p{padding:17px 22px 20px;background:#1b384e;color:#dbe9f4;font-size:15px}
figure strong{color:white}
section{border-top:1px solid #cbd6d5;padding:32px 0}
h2{font-size:30px;letter-spacing:-.03em;line-height:1.2}
ol{list-style:none;display:grid;grid-template-columns:repeat(3,1fr);padding:0;margin:24px 0 0;gap:32px}
li{position:relative}
li:before{content:"";display:block;position:absolute;top:17px;left:42px;right:-24px;height:1px;background:#b4c6c5}
li:last-child:before{display:none}
.num{display:grid;place-items:center;width:36px;height:36px;border-radius:50%;background:#e1efea;color:#086854;font:650 14px ui-monospace,monospace}
li:last-child .num{background:#066758;color:white}
.stage{margin:16px 0 6px;font-size:12px;letter-spacing:.04em}
h3{font-size:19px;letter-spacing:-.025em;line-height:1.35}
h3 span{font-size:14px;color:#486470;white-space:nowrap;font-weight:500}
li p{font-size:15px;margin-top:8px}
footer{gap:12px;border-top:1px solid #cbd6d5;padding:22px 0 36px;font-size:14px}
@media(max-width:950px){
.hero{gap:3%;grid-template-columns:1fr 1fr}
ol{gap:20px}li:before{right:-12px}
}
@media(max-width:800px){
header,main{max-width:580px}
.hero,ol{grid-template-columns:1fr;gap:28px}
h1{font-size:clamp(41px,10vw,60px)}
li{padding-left:50px}
.num{position:absolute;left:0}
li:before{height:auto;width:1px;top:43px;bottom:-21px;left:18px}
.stage{margin-top:0}
.context{display:none}
}
@media(max-width:460px){
figcaption,figure p{padding:14px}
figcaption{font-size:11px}
.meta{font-size:13px;gap:8px 12px}
.meta span{gap:4px}
a{width:100%;justify-content:space-between;gap:6px;padding:15px}
}
</style></head><body>
<header>
<div class="logo"><svg width="38" height="34" viewBox="0 0 38 34" aria-hidden="true"><path fill="#087562" d="M0 25l5-7H1L11 9H8L22 2l-2 6 10-1-4 6 11 10-7 6H11Z"/><path fill="#f9faf6" d="M13 29q1-12 12-13l11 8-7 5Z"/><circle cx="25" cy="21" r="2" fill="#102836"/><circle cx="35" cy="24" r="3" fill="#102836"/></svg>Hedgehog <span>Learn</span></div>
<div class="context">NeoCloud Tycoon ${icon('m9 6 6 6-6 6')} Engineering</div>
</header>
<main>
<div class="hero"><div>
<div class="eyebrow">Network operations</div>
<h1>${esc(topic.title)}</h1>
<p class="lead">${esc(topic.outcome)}</p>
<div class="meta">
<span>${icon('M5 19v-4m7 4V9m7 10V4')}${esc(topic.level)}</span>
<span>${icon('M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2')}${esc(topic.minutes)} min exercise</span>
<span>${icon('m12 2 9 5v10l-9 5-9-5V7Zm-9 5 9 5 9-5m-9 5v10')}Simulation</span>
</div>
<a href="${esc(launch.href)}">Open in NeoCloud Tycoon ${icon('M5 19 19 5M6 5h13v13')}</a>
<p class="note">Allow about ${first.minutes + second.minutes + topic.minutes} minutes from the beginning. Tycoon resumes your first unfinished step in this browser. If both paths are complete, the check takes about ${topic.minutes} minutes.</p>
</div>
<figure>
<figcaption>Expected access <span>Hall 01</span></figcaption>
${diagram}
<p><strong>Is server 17 isolated?</strong> Kite needs access for a training job. Mira, another tenant, must stay out. A timeout for Mira could mean a broken link, so look for a matching denial in the policy record.</p>
</figure></div>
<section><h2>Your route to this topic</h2>
<ol>${steps.map(([item,path,why],i)=>`<li><div class="num" aria-hidden="true">0${i+1}</div>
<div class="stage">${esc(path)}</div>
<h3>${esc(item.title)} <span>· ${esc(item.minutes)} min</span></h3>
<p>${why}</p></li>`).join('')}</ol>
</section>
<footer>${icon('M18 9A6 6 0 1 1 6 9a6 6 0 1 1 12 0M8 14l-2 8 6-3 6 3-2-8')}
<p><strong>Planned badges.</strong> Module badges would mark individual activities and path badges would mark a full sequence. This preview awards neither.</p></footer>
</main></body></html>\n`)
