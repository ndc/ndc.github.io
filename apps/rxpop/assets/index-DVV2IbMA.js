const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./game-Bba5qyG9.js","./three-bCKID5YF.js"])))=>i.map(i=>d[i]);
var q=Object.defineProperty;var B=(e,t,n)=>t in e?q(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n;var c=(e,t,n)=>B(e,typeof t!="symbol"?t+"":t,n);(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))r(s);new MutationObserver(s=>{for(const i of s)if(i.type==="childList")for(const o of i.addedNodes)o.tagName==="LINK"&&o.rel==="modulepreload"&&r(o)}).observe(document,{childList:!0,subtree:!0});function n(s){const i={};return s.integrity&&(i.integrity=s.integrity),s.referrerPolicy&&(i.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?i.credentials="include":s.crossOrigin==="anonymous"?i.credentials="omit":i.credentials="same-origin",i}function r(s){if(s.ep)return;s.ep=!0;const i=n(s);fetch(s.href,i)}})();const G="modulepreload",K=function(e,t){return new URL(e,t).href},T={},Y=function(t,n,r){let s=Promise.resolve();if(n&&n.length>0){let o=function(d){return Promise.all(d.map(f=>Promise.resolve(f).then(m=>({status:"fulfilled",value:m}),m=>({status:"rejected",reason:m}))))};const l=document.getElementsByTagName("link"),u=document.querySelector("meta[property=csp-nonce]"),a=(u==null?void 0:u.nonce)||(u==null?void 0:u.getAttribute("nonce"));s=o(n.map(d=>{if(d=K(d,r),d in T)return;T[d]=!0;const f=d.endsWith(".css"),m=f?'[rel="stylesheet"]':"";if(!!r)for(let v=l.length-1;v>=0;v--){const S=l[v];if(S.href===d&&(!f||S.rel==="stylesheet"))return}else if(document.querySelector(`link[href="${d}"]${m}`))return;const p=document.createElement("link");if(p.rel=f?"stylesheet":G,f||(p.as="script"),p.crossOrigin="",p.href=d,a&&p.setAttribute("nonce",a),document.head.appendChild(p),f)return new Promise((v,S)=>{p.addEventListener("load",v),p.addEventListener("error",()=>S(new Error(`Unable to preload CSS for ${d}`)))})}))}function i(o){const l=new Event("vite:preloadError",{cancelable:!0});if(l.payload=o,window.dispatchEvent(l),!l.defaultPrevented)throw o}return s.then(o=>{for(const l of o||[])l.status==="rejected"&&i(l.reason);return t().catch(i)})},H=`// ============================================================================\r
// Builder: a patient god that grows its settlements.\r
//\r
// This is the computer rival's whole brain, written as a god script with the\r
// same API you can use. It runs with two names in scope:\r
//   god - your tribe's god: events, views of the world, and actions\r
//   rx  - the RxJS library (optional; plain god.on(...) callbacks work too)\r
//\r
// Every second it looks at a few of its buildings and walkers, finds edits\r
// that would flatten land for them, and makes the one that does the most good\r
// for the least mana. It also uses divine powers: it rallies its people to a\r
// building under attack, and now and then strikes at its enemy.\r
// ============================================================================\r
\r
// --- Persona: tweak these to change how this god plays ----------------------\r
const THINK_EVERY = 10;   // ticks between decisions (10 ticks = 1 second)\r
const MANA_RESERVE = 10;  // mana always kept in hand, never spent\r
const MAX_COST = 8;       // most mana spent on a single edit\r
const GROW_WEIGHT = 1;    // how much it values growing its buildings...\r
const SETTLE_WEIGHT = 0.6; // ...versus flattening land so walkers can settle\r
const LOOK_AT = 4;        // buildings and walkers considered per decision\r
const POWER_USE = 0.3;    // 0 = never casts powers, 1 = casts whenever it can\r
const AGGRESSION = 0.3;   // 0 = only defends, 1 = strikes at every chance\r
const STRIKE_EVERY = 50;  // ticks between thinking about a strike\r
const RALLY_COOLDOWN = 100; // ticks between rallies to buildings under attack\r
\r
const COSTS = { beacon: 20, earthquake: 120 };\r
\r
const { fromEvent, filter, map } = rx;\r
\r
// Pick up to \`n\` items at random. god.random() is the game's seeded random\r
// generator: use it instead of Math.random so games replay exactly.\r
function sample(items, n) {\r
    const pool = items.slice();\r
    const picked = [];\r
    while (picked.length < n && pool.length > 0) {\r
        const i = Math.floor(god.random() * pool.length);\r
        picked.push(pool[i]);\r
        pool[i] = pool[pool.length - 1];\r
        pool.pop();\r
    }\r
    return picked;\r
}\r
\r
// The best edit we can afford: score = benefit × weight / cost.\r
// A building with more room to grow is worth more; cheaper edits are better.\r
function bestEdit(budget) {\r
    let best = null;\r
    const consider = (edit, value) => {\r
        const score = value / edit.cost;\r
        if (!best || score > best.score) best = { ...edit, score };\r
    };\r
    for (const building of sample(god.myBuildings(), LOOK_AT)) {\r
        for (const edit of god.levellingCandidates(building, budget)) {\r
            consider(edit, GROW_WEIGHT * edit.room);\r
        }\r
    }\r
    for (const walker of sample(god.myWalkers(), LOOK_AT)) {\r
        for (const edit of god.settlingCandidates(walker, budget)) {\r
            consider(edit, SETTLE_WEIGHT);\r
        }\r
    }\r
    return best;\r
}\r
\r
// Every THINK_EVERY ticks (offset by tribe so several gods don't all think\r
// on the same tick): work out the budget, choose an edit, make it.\r
// Time is counted in ticks, never milliseconds, so the game stays deterministic.\r
fromEvent(god, 'tick')\r
    .pipe(\r
        filter(({ tick }) => (tick + god.tribe) % THINK_EVERY === 0),\r
        map(() => Math.min(god.mana - MANA_RESERVE, MAX_COST)),\r
        filter((budget) => budget >= 1),\r
        map((budget) => bestEdit(budget)),\r
        filter((edit) => edit !== null),\r
    )\r
    .subscribe((edit) => {\r
        if (edit.action === 'raise') god.raise(edit.x, edit.y);\r
        else god.lower(edit.x, edit.y);\r
    });\r
\r
// --- Divine powers ------------------------------------------------------------\r
\r
// Can we cast this and still keep our reserve?\r
const canAfford = (power) => god.mana - COSTS[power] >= MANA_RESERVE;\r
\r
// Distance in tiles (diagonals count as one step).\r
const tiles = (a, b) => Math.max(Math.abs(a.tx - b.tx), Math.abs(a.ty - b.ty));\r
\r
// Defend: when one of our buildings is attacked, plant the beacon there so our\r
// people gather to fight back.\r
let lastRally = -Infinity;\r
fromEvent(god, 'buildingAttacked')\r
    .pipe(\r
        filter(() => POWER_USE > 0 && god.tick - lastRally >= RALLY_COOLDOWN),\r
        filter(() => canAfford('beacon')),\r
    )\r
    .subscribe(({ tx, ty }) => {\r
        if (god.cast('beacon', tx, ty).ok) {\r
            lastRally = god.tick;\r
            god.log(\`rallying to our building at (\${tx}, \${ty})\`);\r
        }\r
    });\r
\r
// The enemy's most valuable building: highest level, then most people.\r
function enemyPrize() {\r
    let prize = null;\r
    for (const b of god.enemyBuildings()) {\r
        if (!prize || b.level > prize.level || (b.level === prize.level && b.population > prize.population)) prize = b;\r
    }\r
    return prize;\r
}\r
\r
// Strike: every STRIKE_EVERY ticks, with a chance set by the persona, go after\r
// the enemy's prize. An earthquake if we can afford one; otherwise move our\r
// beacon to our building nearest to it, so our people mass at the front.\r
fromEvent(god, 'tick')\r
    .pipe(\r
        filter(({ tick }) => (tick + god.tribe) % STRIKE_EVERY === 0),\r
        filter(() => god.random() < POWER_USE * AGGRESSION),\r
        map(() => enemyPrize()),\r
        filter((prize) => prize !== null),\r
    )\r
    .subscribe((prize) => {\r
        if (canAfford('earthquake')) {\r
            god.cast('earthquake', prize.tx, prize.ty);\r
            god.log(\`earthquake on the enemy at (\${prize.tx}, \${prize.ty})\`);\r
            return;\r
        }\r
        const mine = god.myBuildings();\r
        if (mine.length === 0 || !canAfford('beacon')) return;\r
        const front = mine.reduce((best, b) => (tiles(b, prize) < tiles(best, prize) ? b : best));\r
        if (god.cast('beacon', front.tx, front.ty).ok) {\r
            god.log(\`massing at (\${front.tx}, \${front.ty}) to face the enemy\`);\r
        }\r
    });\r
`,$={builder:H};function W(e){const t=$[e];if(t===void 0)throw new RangeError(`unknown persona "${e}"`);return t}function it(e){return e.kind==="script"?e.source:e.kind==="ai"?W(e.persona):null}const O=1,z=3,y="save:";function D(){try{return globalThis.localStorage??null}catch{return null}}class C{constructor(t=D()){this.storage=t}save(t,n,r,s=new Date){if(!this.storage||!E(t))return!1;const i={version:O,savedAt:s.toISOString(),options:n,world:r};try{return this.storage.setItem(y+t,JSON.stringify(i)),!0}catch{return!1}}load(t){if(!this.storage||!E(t))return null;try{const n=this.storage.getItem(y+t);if(!n)return null;const r=JSON.parse(n);return(r==null?void 0:r.version)!==O||!r.world||!r.options?null:r}catch{return null}}list(){const t=[];for(let n=1;n<=z;n++){const r=this.load(n);t.push(r?{slot:n,savedAt:r.savedAt,tick:r.world.tick,options:r.options}:null)}return t}remove(t){if(!(!this.storage||!E(t)))try{this.storage.removeItem(y+t)}catch{}}}function E(e){return Number.isInteger(e)&&e>=1&&e<=z}function U(e){const t=Math.floor(e.tick/10);return`${`${Math.floor(t/60)}:${String(t%60).padStart(2,"0")}`} played · ${e.options.mapSize}×${e.options.mapSize} · seed ${e.options.seed}`}const N="godScript",j=250;class ot{constructor(t,n,r,s=document.body,i={}){c(this,"root");c(this,"editor");c(this,"runButton");c(this,"stopButton");c(this,"stateLabel");c(this,"logView");c(this,"generation",0);c(this,"shownLogLines",-1);c(this,"shownLastLine","");c(this,"lastRefresh",-1/0);this.god=t,this.script=n;const o=i.storageKey===void 0?N:i.storageKey;this.root=document.createElement("div"),this.root.className="script-panel collapsed",this.root.innerHTML=`
            <button type="button" class="sp-toggle" title="${i.title??"Script your god"}">${i.toggleLabel??"⟨/⟩ Script"}</button>
            <div class="sp-body">
                <div class="sp-head">
                    <strong>${i.title??"Your god's script"}</strong>
                    <span class="sp-state" data-id="state">stopped</span>
                </div>
                <textarea class="sp-editor" data-id="editor" spellcheck="false" wrap="off"
                    aria-label="Script source"></textarea>
                <div class="sp-actions">
                    <button type="button" data-id="run">Run</button>
                    <button type="button" data-id="stop">Stop</button>
                    <button type="button" data-id="example" class="sp-quiet">${i.exampleLabel??"Load example"}</button>
                </div>
                <pre class="sp-log" data-id="log" aria-label="Script log"></pre>
            </div>`,s.appendChild(this.root);const l=a=>this.root.querySelector(`[data-id="${a}"]`);this.editor=l("editor"),this.runButton=l("run"),this.stopButton=l("stop"),this.stateLabel=l("state"),this.logView=l("log");const u=a=>{o&&X(o,a)};this.editor.value=i.initialSource??(o?F(o):null)??r,this.editor.addEventListener("input",()=>u(this.editor.value)),this.editor.addEventListener("keydown",a=>{a.key==="Tab"&&(a.preventDefault(),this.editor.setRangeText("    ",this.editor.selectionStart,this.editor.selectionEnd,"end"),u(this.editor.value))}),this.root.querySelector(".sp-toggle").addEventListener("click",()=>{var d;this.root.classList.toggle("collapsed")===!1&&(this.lastRefresh=-1/0,(d=i.onOpen)==null||d.call(i))}),this.runButton.addEventListener("click",()=>this.run()),this.stopButton.addEventListener("click",()=>this.stop()),l("example").addEventListener("click",()=>{this.editor.value=r,u(r)}),this.showState(this.script.state)}collapse(){this.root.classList.add("collapsed")}run(){const t=++this.generation;this.showState("starting"),this.script.start(this.editor.value).then(n=>{t===this.generation&&this.showState(n)})}stop(){this.generation++,this.script.stop(),this.showState("stopped")}update(t){if(this.root.classList.contains("collapsed")||t-this.lastRefresh<j)return;this.lastRefresh=t,this.stateLabel.dataset.state!=="starting"&&this.showState(this.script.state);const n=this.god.logs,r=n[n.length-1]??"";n.length===this.shownLogLines&&r===this.shownLastLine||(this.shownLogLines=n.length,this.shownLastLine=r,this.logView.textContent=n.slice(-60).join(`
`),this.logView.scrollTop=this.logView.scrollHeight)}showState(t){this.stateLabel.textContent=t,this.stateLabel.dataset.state=t,this.stopButton.disabled=t!=="running",this.runButton.textContent=t==="running"?"Restart":"Run"}}function F(e){try{return localStorage.getItem(e)}catch{return null}}function X(e,t){try{localStorage.setItem(e,t)}catch{}}function at(e){return e.playerScript!==void 0?{kind:"script",source:e.playerScript}:{kind:"human"}}const w="custom",M="rivalScript";function lt(e){return e.rivalScript!==void 0?{kind:"script",source:e.rivalScript}:{kind:"ai",persona:e.rivalPersona}}function R(){try{return globalThis.localStorage??null}catch{return null}}function V(e,t){try{return(t==null?void 0:t.getItem(e))??null}catch{return null}}function J(e=R()){return V(M,e)}function Z(e=R()){return V(N,e)}function _(e,t=R()){try{t==null||t.setItem(M,e)}catch{}}const Q=[{label:"Small",size:32},{label:"Normal",size:48},{label:"Large",size:64}],L=999999;function k(){return 1+Math.floor(Math.random()*L)}class tt{constructor(t,n,r=()=>{},s=new C,i=document.body){c(this,"root");c(this,"size");c(this,"seed");c(this,"persona");c(this,"rivalScript");c(this,"player");c(this,"example");this.onStart=n,this.onLoad=r,this.slots=s,this.root=document.createElement("div"),this.root.className="menu",this.root.hidden=!0,this.root.innerHTML=`
            <form class="menu-card">
                <h1>RxPop</h1>
                <p class="menu-tagline">Shape the land. Grow your people. Outlast the rival god.</p>
                <label>Island
                    <select data-id="size">
                        ${Q.map(a=>`<option value="${a.size}">${a.label} (${a.size}×${a.size})</option>`).join("")}
                    </select>
                </label>
                <label>Seed
                    <span class="menu-seed">
                        <input data-id="seed" type="number" min="1" max="${L}" step="1" required>
                        <button type="button" data-id="reroll" title="New random seed">🎲</button>
                    </span>
                </label>
                <label>You
                    <select data-id="player">
                        <option value="human">Play with mouse and keyboard</option>
                        <option value="script">Your script plays from the start</option>
                    </select>
                </label>
                <label>Rival
                    <select data-id="persona">
                        ${Object.keys(t).map(a=>`<option value="${a}">${et(a)}</option>`).join("")}
                        <option value="${w}">Custom script…</option>
                    </select>
                </label>
                <div class="menu-rival-script" data-id="rival-script-box" hidden>
                    <textarea class="sp-editor" data-id="rival-script" spellcheck="false" wrap="off"
                        aria-label="Rival script source"></textarea>
                    <div class="menu-rival-actions">
                        <span>The rival's god plays this script, sandboxed like yours.</span>
                        <button type="button" data-id="rival-example">Load example</button>
                    </div>
                </div>
                <button type="submit" class="menu-start">Start</button>
                <div class="menu-status" data-id="status" role="status"></div>
                <div class="menu-saves" data-id="saves"></div>
            </form>`,i.appendChild(this.root);const o=a=>this.root.querySelector(`[data-id="${a}"]`);this.size=o("size"),this.seed=o("seed"),this.persona=o("persona"),this.rivalScript=o("rival-script"),this.player=o("player");const l=Object.values(t)[0]??"";this.example=l,this.rivalScript.value=J()??l,this.rivalScript.addEventListener("input",()=>_(this.rivalScript.value)),o("rival-example").addEventListener("click",()=>{this.rivalScript.value=l,_(l)});const u=o("rival-script-box");this.persona.addEventListener("change",()=>{u.hidden=this.persona.value!==w}),this.size.value="48",this.seed.value=String(k()),o("reroll").addEventListener("click",()=>{this.seed.value=String(k())}),this.root.querySelector("form").addEventListener("submit",a=>{a.preventDefault(),this.onStart(this.choice())})}show(){this.renderSaves(),this.root.hidden=!1,this.root.querySelector(".menu-start").focus()}hide(){this.root.hidden=!0}setStatus(t){this.root.querySelector('[data-id="status"]').textContent=t,this.root.querySelector(".menu-start").disabled=t!==""}renderSaves(){const t=this.root.querySelector('[data-id="saves"]'),n=this.slots.list().filter(r=>r!==null);t.hidden=n.length===0,t.innerHTML=n.length?'<div class="menu-saves-title">Continue a saved game</div>':"";for(const r of n){const s=document.createElement("button");s.type="button",s.className="menu-load",s.innerHTML=`<b>Slot ${r.slot}</b><span>${U(r)}</span>`,s.title="Scripts restart when a game is loaded",s.addEventListener("click",()=>this.onLoad(r.slot)),t.appendChild(s)}}choice(){const t=Math.round(Number(this.seed.value)),n=this.persona.value===w;return{mapSize:Number(this.size.value),seed:Number.isFinite(t)&&t>=1?Math.min(t,L):k(),rivalPersona:this.persona.value,...n?{rivalScript:this.rivalScript.value}:{},...this.player.value==="script"?{playerScript:Z()??this.example}:{}}}}function et(e){return e.charAt(0).toUpperCase()+e.slice(1)}const x=document.getElementById("app"),nt=Y(()=>import("./game-Bba5qyG9.js"),__vite__mapDeps([0,1]),import.meta.url),A=new C;let h=null,b=null;const g=new tt($,e=>void I({...e,onPlayAgain:P}),e=>{const t=A.load(e);t&&I({...t.options,snapshot:t.world,onPlayAgain:P})},A);async function I(e){g.setStatus("Loading…");let t;try{t=await nt}catch(s){console.error(s),g.setStatus("The game could not be loaded. Check your connection and reload the page.");return}const{Game:n,createRenderer:r}=t;g.setStatus(""),g.hide(),h==null||h.dispose(),b??(b=r(x)),h=new n(b,x,e),h.start()}function P(){h==null||h.dispose(),h=null,b==null||b.clear(),g.show()}g.show();export{$ as P,C as S,z as a,ot as b,it as c,U as d,at as p,lt as r};
