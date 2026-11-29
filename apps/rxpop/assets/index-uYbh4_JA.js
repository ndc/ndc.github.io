const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./game-BGSK2i9w.js","./three-bCKID5YF.js"])))=>i.map(i=>d[i]);
var N=Object.defineProperty;var M=(t,e,r)=>e in t?N(t,e,{enumerable:!0,configurable:!0,writable:!0,value:r}):t[e]=r;var g=(t,e,r)=>M(t,typeof e!="symbol"?e+"":e,r);(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const n of document.querySelectorAll('link[rel="modulepreload"]'))o(n);new MutationObserver(n=>{for(const i of n)if(i.type==="childList")for(const a of i.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&o(a)}).observe(document,{childList:!0,subtree:!0});function r(n){const i={};return n.integrity&&(i.integrity=n.integrity),n.referrerPolicy&&(i.referrerPolicy=n.referrerPolicy),n.crossOrigin==="use-credentials"?i.credentials="include":n.crossOrigin==="anonymous"?i.credentials="omit":i.credentials="same-origin",i}function o(n){if(n.ep)return;n.ep=!0;const i=r(n);fetch(n.href,i)}})();const x="modulepreload",C=function(t,e){return new URL(t,e).href},R={},O=function(e,r,o){let n=Promise.resolve();if(r&&r.length>0){let a=function(l){return Promise.all(l.map(u=>Promise.resolve(u).then(f=>({status:"fulfilled",value:f}),f=>({status:"rejected",reason:f}))))};const s=document.getElementsByTagName("link"),h=document.querySelector("meta[property=csp-nonce]"),k=(h==null?void 0:h.nonce)||(h==null?void 0:h.getAttribute("nonce"));n=a(r.map(l=>{if(l=C(l,o),l in R)return;R[l]=!0;const u=l.endsWith(".css"),f=u?'[rel="stylesheet"]':"";if(!!o)for(let m=s.length-1;m>=0;m--){const v=s[m];if(v.href===l&&(!u||v.rel==="stylesheet"))return}else if(document.querySelector(`link[href="${l}"]${f}`))return;const c=document.createElement("link");if(c.rel=u?"stylesheet":x,u||(c.as="script"),c.crossOrigin="",c.href=l,k&&c.setAttribute("nonce",k),document.head.appendChild(c),u)return new Promise((m,v)=>{c.addEventListener("load",m),c.addEventListener("error",()=>v(new Error(`Unable to preload CSS for ${l}`)))})}))}function i(a){const s=new Event("vite:preloadError",{cancelable:!0});if(s.payload=a,window.dispatchEvent(s),!s.defaultPrevented)throw a}return n.then(a=>{for(const s of a||[])s.status==="rejected"&&i(s.reason);return e().catch(i)})},q=`// ============================================================================\r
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
`,P={builder:q};function U(t){const e=P[t];if(e===void 0)throw new RangeError(`unknown persona "${t}"`);return e}const _=1,I=3,y="save:";function G(){try{return globalThis.localStorage??null}catch{return null}}class ${constructor(e=G()){this.storage=e}save(e,r,o,n=new Date){if(!this.storage||!S(e))return!1;const i={version:_,savedAt:n.toISOString(),options:r,world:o};try{return this.storage.setItem(y+e,JSON.stringify(i)),!0}catch{return!1}}load(e){if(!this.storage||!S(e))return null;try{const r=this.storage.getItem(y+e);if(!r)return null;const o=JSON.parse(r);return(o==null?void 0:o.version)!==_||!o.world||!o.options?null:o}catch{return null}}list(){const e=[];for(let r=1;r<=I;r++){const o=this.load(r);e.push(o?{slot:r,savedAt:o.savedAt,tick:o.world.tick,options:o.options}:null)}return e}remove(e){if(!(!this.storage||!S(e)))try{this.storage.removeItem(y+e)}catch{}}}function S(t){return Number.isInteger(t)&&t>=1&&t<=I}function V(t){const e=Math.floor(t.tick/10);return`${`${Math.floor(e/60)}:${String(e%60).padStart(2,"0")}`} played · ${t.options.mapSize}×${t.options.mapSize} · seed ${t.options.seed}`}const W=[{label:"Small",size:32},{label:"Normal",size:48},{label:"Large",size:64}],w=999999;function E(){return 1+Math.floor(Math.random()*w)}class K{constructor(e,r,o=()=>{},n=new $,i=document.body){g(this,"root");g(this,"size");g(this,"seed");g(this,"persona");this.onStart=r,this.onLoad=o,this.slots=n,this.root=document.createElement("div"),this.root.className="menu",this.root.hidden=!0,this.root.innerHTML=`
            <form class="menu-card">
                <h1>RxPop</h1>
                <p class="menu-tagline">Shape the land. Grow your people. Outlast the rival god.</p>
                <label>Island
                    <select data-id="size">
                        ${W.map(s=>`<option value="${s.size}">${s.label} (${s.size}×${s.size})</option>`).join("")}
                    </select>
                </label>
                <label>Seed
                    <span class="menu-seed">
                        <input data-id="seed" type="number" min="1" max="${w}" step="1" required>
                        <button type="button" data-id="reroll" title="New random seed">🎲</button>
                    </span>
                </label>
                <label>Rival
                    <select data-id="persona">
                        ${e.map(s=>`<option value="${s}">${D(s)}</option>`).join("")}
                    </select>
                </label>
                <button type="submit" class="menu-start">Start</button>
                <div class="menu-status" data-id="status" role="status"></div>
                <div class="menu-saves" data-id="saves"></div>
            </form>`,i.appendChild(this.root);const a=s=>this.root.querySelector(`[data-id="${s}"]`);this.size=a("size"),this.seed=a("seed"),this.persona=a("persona"),this.size.value="48",this.seed.value=String(E()),a("reroll").addEventListener("click",()=>{this.seed.value=String(E())}),this.root.querySelector("form").addEventListener("submit",s=>{s.preventDefault(),this.onStart(this.choice())})}show(){this.renderSaves(),this.root.hidden=!1,this.root.querySelector(".menu-start").focus()}hide(){this.root.hidden=!0}setStatus(e){this.root.querySelector('[data-id="status"]').textContent=e,this.root.querySelector(".menu-start").disabled=e!==""}renderSaves(){const e=this.root.querySelector('[data-id="saves"]'),r=this.slots.list().filter(o=>o!==null);e.hidden=r.length===0,e.innerHTML=r.length?'<div class="menu-saves-title">Continue a saved game</div>':"";for(const o of r){const n=document.createElement("button");n.type="button",n.className="menu-load",n.innerHTML=`<b>Slot ${o.slot}</b><span>${V(o)}</span>`,n.title="Scripts restart when a game is loaded",n.addEventListener("click",()=>this.onLoad(o.slot)),e.appendChild(n)}}choice(){const e=Math.round(Number(this.seed.value));return{mapSize:Number(this.size.value),seed:Number.isFinite(e)&&e>=1?Math.min(e,w):E(),rivalPersona:this.persona.value}}}function D(t){return t.charAt(0).toUpperCase()+t.slice(1)}const A=document.getElementById("app"),H=Promise.all([O(()=>import("./game-BGSK2i9w.js"),__vite__mapDeps([0,1]),import.meta.url),O(()=>import("./esm5-C25Gp_Kb.js"),[],import.meta.url)]),T=new $;let d=null,b=null;const p=new K(Object.keys(P),t=>void z({...t,onPlayAgain:L}),t=>{const e=T.load(t);e&&z({...e.options,snapshot:e.world,onPlayAgain:L})},T);async function z(t){p.setStatus("Loading…");let e;try{e=await H}catch(i){console.error(i),p.setStatus("The game could not be loaded. Check your connection and reload the page.");return}const[{Game:r,createRenderer:o},n]=e;p.setStatus(""),p.hide(),d==null||d.dispose(),b??(b=o(A)),d=new r(b,A,t,n),d.start()}function L(){d==null||d.dispose(),d=null,b==null||b.clear(),p.show()}p.show();export{P,$ as S,I as a,V as d,U as p};
