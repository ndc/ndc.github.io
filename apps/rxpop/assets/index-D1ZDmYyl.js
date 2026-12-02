const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./game-Dd1-cRET.js","./three-CMdIOOur.js"])))=>i.map(i=>d[i]);
var fe=Object.defineProperty;var be=(n,e,t)=>e in n?fe(n,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):n[e]=t;var l=(n,e,t)=>be(n,typeof e!="symbol"?e+"":e,t);(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))r(s);new MutationObserver(s=>{for(const o of s)if(o.type==="childList")for(const i of o.addedNodes)i.tagName==="LINK"&&i.rel==="modulepreload"&&r(i)}).observe(document,{childList:!0,subtree:!0});function t(s){const o={};return s.integrity&&(o.integrity=s.integrity),s.referrerPolicy&&(o.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?o.credentials="include":s.crossOrigin==="anonymous"?o.credentials="omit":o.credentials="same-origin",o}function r(s){if(s.ep)return;s.ep=!0;const o=t(s);fetch(s.href,o)}})();const me="modulepreload",ye=function(n,e){return new URL(n,e).href},V={},ke=function(e,t,r){let s=Promise.resolve();if(t&&t.length>0){let i=function(h){return Promise.all(h.map(u=>Promise.resolve(u).then(f=>({status:"fulfilled",value:f}),f=>({status:"rejected",reason:f}))))};const a=document.getElementsByTagName("link"),c=document.querySelector("meta[property=csp-nonce]"),d=(c==null?void 0:c.nonce)||(c==null?void 0:c.getAttribute("nonce"));s=i(t.map(h=>{if(h=ye(h,r),h in V)return;V[h]=!0;const u=h.endsWith(".css"),f=u?'[rel="stylesheet"]':"";if(!!r)for(let k=a.length-1;k>=0;k--){const w=a[k];if(w.href===h&&(!u||w.rel==="stylesheet"))return}else if(document.querySelector(`link[href="${h}"]${f}`))return;const p=document.createElement("link");if(p.rel=u?"stylesheet":me,u||(p.as="script"),p.crossOrigin="",p.href=h,d&&p.setAttribute("nonce",d),document.head.appendChild(p),u)return new Promise((k,w)=>{p.addEventListener("load",k),p.addEventListener("error",()=>w(new Error(`Unable to preload CSS for ${h}`)))})}))}function o(i){const a=new Event("vite:preloadError",{cancelable:!0});if(a.payload=i,window.dispatchEvent(a),!a.defaultPrevented)throw i}return s.then(i=>{for(const a of i||[])a.status==="rejected"&&o(a.reason);return e().catch(o)})},we=`// ============================================================================\r
// Hermit: a quiet god that keeps to itself.\r
//\r
// It tends its land slowly and makes small edits, and it keeps a large mana\r
// reserve it never touches. It casts no powers at all, and it tells its people\r
// to stay home: they wait a long time before raiding, and only raid close by.\r
//\r
// Like every rival, it is a god script with the same API you can use:\r
//   god - your tribe's god: events, views of the world, and actions\r
//   rx  - the RxJS library (this one doesn't need it)\r
// ============================================================================\r
\r
// --- Persona: tweak these to change how this god plays ----------------------\r
const THINK_EVERY = 30;   // ticks between decisions (10 ticks = 1 second)\r
const MANA_RESERVE = 30;  // mana always kept in hand, never spent\r
const MAX_COST = 3;       // most mana spent on a single edit\r
const SETTLE_WEIGHT = 0.6; // how much it values flattening land for walkers vs growing a building\r
const LOOK_AT = 2;        // buildings and walkers considered per decision\r
const RAID_AFTER = 300;   // ticks a homeless walker looks for a home before raiding\r
const RAID_RANGE = 4;     // tiles raiders look for enemy buildings\r
\r
// Pick up to \`n\` items at random, with the game's seeded generator.\r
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
// The best edit we can afford: more room to grow and a lower cost are better.\r
function bestEdit(budget) {\r
    let best = null;\r
    const consider = (edit, value) => {\r
        const score = value / edit.cost;\r
        if (!best || score > best.score) best = { ...edit, score };\r
    };\r
    for (const building of sample(god.myBuildings(), LOOK_AT)) {\r
        for (const edit of god.levellingCandidates(building, budget)) consider(edit, edit.room);\r
    }\r
    for (const walker of sample(god.myWalkers(), LOOK_AT)) {\r
        for (const edit of god.settlingCandidates(walker, budget)) consider(edit, SETTLE_WEIGHT);\r
    }\r
    return best;\r
}\r
\r
// A timid people: set once, on the first tick we play.\r
god.once('tick', () => god.setPolicy({ raidAfter: RAID_AFTER, raidRange: RAID_RANGE }));\r
\r
// Every THINK_EVERY ticks, make the best small edit we can afford.\r
god.on('tick', ({ tick }) => {\r
    if ((tick + god.tribe) % THINK_EVERY !== 0) return;\r
    const budget = Math.min(god.mana - MANA_RESERVE, MAX_COST);\r
    if (budget < 1) return;\r
    const edit = bestEdit(budget);\r
    if (!edit) return;\r
    if (edit.action === 'raise') god.raise(edit.x, edit.y);\r
    else god.lower(edit.x, edit.y);\r
});\r
`,Ee=`// ============================================================================\r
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
`,ve=`// ============================================================================\r
// Raider: a builder that sends its people to take your towns.\r
//\r
// It grows its settlements the way the builder does (see builder.js), only a\r
// little faster, and it fights. It tells its people to raid sooner and\r
// further, sends its strongest homeless walkers against enemy buildings they\r
// can beat (god.order), rallies to its buildings under attack, and strikes\r
// at the enemy more often.\r
//\r
// It runs with two names in scope:\r
//   god - your tribe's god: events, views of the world, and actions\r
//   rx  - the RxJS library (optional; plain god.on(...) callbacks work too)\r
// ============================================================================\r
\r
// --- Persona: tweak these to change how this god plays ----------------------\r
const THINK_EVERY = 6;    // ticks between decisions (10 ticks = 1 second)\r
const MANA_RESERVE = 10;  // mana always kept in hand, never spent\r
const MAX_COST = 8;       // most mana spent on a single edit\r
const GROW_WEIGHT = 1;    // how much it values growing its buildings...\r
const SETTLE_WEIGHT = 0.6; // ...versus flattening land so walkers can settle\r
const LOOK_AT = 5;        // buildings and walkers considered per decision\r
const POWER_USE = 0.4;    // 0 = never casts powers, 1 = casts whenever it can\r
const AGGRESSION = 0.4;   // 0 = only defends, 1 = strikes at every chance\r
const STRIKE_EVERY = 40;  // ticks between thinking about a strike\r
const RALLY_COOLDOWN = 60; // ticks between rallies to buildings under attack\r
const RAID_AFTER = 40;    // ticks a homeless walker looks for a home before raiding\r
const RAID_RANGE = 14;    // tiles raiders look for enemy buildings by themselves\r
const ORDER_EVERY = 20;   // ticks between sending a walker to attack\r
const ORDER_RANGE = 28;   // furthest enemy building it sends a walker to, in tiles\r
const MIN_HOMELESS = 20;  // leave walkers that just left home time to settle\r
const ORDER_ABOVE = 200;  // only sends walkers to attack with this much mana: earthquakes come first\r
\r
const COSTS = { beacon: 20, earthquake: 120, order: 5 };\r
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
\r
// --- War ----------------------------------------------------------------------\r
\r
// Raid-happy people: set once, on the first tick we play.\r
god.once('tick', () => god.setPolicy({ raidAfter: RAID_AFTER, raidRange: RAID_RANGE }));\r
\r
// Attack: every ORDER_EVERY ticks, send one strong homeless walker against the\r
// nearest enemy building it can beat (more strength than the building has people).\r
fromEvent(god, 'tick')\r
    .pipe(\r
        filter(({ tick }) => (tick + god.tribe) % ORDER_EVERY === 0),\r
        filter(() => god.mana >= ORDER_ABOVE),\r
    )\r
    .subscribe(() => {\r
        const targets = god.enemyBuildings();\r
        if (targets.length === 0) return;\r
        const free = god.myWalkers()\r
            .filter((w) => !w.ordered && w.homelessTicks >= MIN_HOMELESS)\r
            .sort((a, b) => b.strength - a.strength);\r
        for (const walker of free) {\r
            const here = { tx: walker.tileX, ty: walker.tileY };\r
            const beatable = targets.filter((b) => b.population < walker.strength && tiles(b, here) <= ORDER_RANGE);\r
            if (beatable.length === 0) continue;\r
            const target = beatable.reduce((best, b) => (tiles(b, here) < tiles(best, here) ? b : best));\r
            if (god.order(walker, target.tx, target.ty).ok) {\r
                god.log(\`walker \${walker.id} (\${walker.strength}) marches on (\${target.tx}, \${target.ty})\`);\r
            }\r
            return; // one order per decision\r
        }\r
    });\r
`,Se=`// ============================================================================\r
// Strangler: a fast god that chokes your towns and strikes once it is ahead.\r
//\r
// Everything the raider does (see raider.js), thinking faster and looking\r
// at more of its land. It also reads the war: while it is behind its people\r
// behave as usual, and once it outnumbers you it sends them raiding far. Its\r
// strikes are harsher too: an earthquake on your best building when it can\r
// afford one, otherwise a swamp around it to choke its growth.\r
//\r
// It runs with two names in scope:\r
//   god - your tribe's god: events, views of the world, and actions\r
//   rx  - the RxJS library (optional; plain god.on(...) callbacks work too)\r
// ============================================================================\r
\r
// --- Persona: tweak these to change how this god plays ----------------------\r
const THINK_EVERY = 5;    // ticks between decisions (10 ticks = 1 second)\r
const MANA_RESERVE = 10;  // mana always kept in hand, never spent\r
const MAX_COST = 8;       // most mana spent on a single edit\r
const GROW_WEIGHT = 1;    // how much it values growing its buildings...\r
const SETTLE_WEIGHT = 0.6; // ...versus flattening land so walkers can settle\r
const LOOK_AT = 6;        // buildings and walkers considered per decision\r
const POWER_USE = 0.4;    // 0 = never casts powers, 1 = casts whenever it can\r
const AGGRESSION = 0.4;   // 0 = only defends, 1 = strikes at every chance\r
const STRIKE_EVERY = 40;  // ticks between thinking about a strike\r
const RALLY_COOLDOWN = 50; // ticks between rallies to buildings under attack\r
const ORDER_EVERY = 10;   // ticks between sending a walker to attack\r
const ORDER_RANGE = 32;   // furthest enemy building it sends a walker to, in tiles\r
const MIN_HOMELESS = 15;  // leave walkers that just left home time to settle\r
const ORDER_ABOVE = 200;  // only sends walkers to attack with this much mana: earthquakes come first\r
const POLICY_EVERY = 50;  // ticks between rethinking how its people behave\r
const AHEAD_BY = 1.3;     // it attacks once its people outnumber the enemy's this many times\r
const HOLD_BACK = { raidAfter: 50, raidRange: 12 }; // policy while it is behind (the usual one)\r
const ALL_OUT = { raidAfter: 30, raidRange: 18 };   // policy once it is ahead\r
\r
const COSTS = { beacon: 20, earthquake: 120, swamp: 80, order: 5 };\r
\r
// A god may act at most 3 times a tick. Edits and orders fall on the same\r
// ticks, so strikes (up to two casts) and policy changes are shifted onto\r
// other ticks. With a rally on top, no tick asks for more than 3.\r
const STRIKE_PHASE = 3;\r
const POLICY_PHASE = 4;\r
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
// A swamp spares a building's own land (its claim), so aim just past the\r
// claim's edge, on the far side from us, so our own walkers don't march into it.\r
const CLAIM = { 1: 0, 2: 1, 3: 1, 4: 2 }; // claim radius by building level\r
function swampSpot(prize, mine) {\r
    const step = CLAIM[prize.level] + 2;\r
    if (mine.length === 0) return { tx: prize.tx + step, ty: prize.ty };\r
    const near = mine.reduce((best, b) => (tiles(b, prize) < tiles(best, prize) ? b : best));\r
    const dx = Math.sign(prize.tx - near.tx);\r
    const dy = Math.sign(prize.ty - near.ty);\r
    return { tx: prize.tx + dx * step, ty: prize.ty + dy * step };\r
}\r
\r
// Strike: every STRIKE_EVERY ticks, with a chance set by the persona, go after\r
// the enemy's prize. An earthquake if we can afford one; otherwise a swamp\r
// around it (it spares the building's own land, but nothing more can grow\r
// there, and walkers that step in drown); otherwise move our beacon to our\r
// building nearest to it, so our people mass at the front.\r
fromEvent(god, 'tick')\r
    .pipe(\r
        filter(({ tick }) => (tick + god.tribe + STRIKE_PHASE) % STRIKE_EVERY === 0),\r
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
        if (canAfford('swamp')) {\r
            const spot = swampSpot(prize, mine);\r
            if (god.cast('swamp', spot.tx, spot.ty).ok) {\r
                god.log(\`swamp around the enemy at (\${prize.tx}, \${prize.ty})\`);\r
                return;\r
            }\r
        }\r
        if (mine.length === 0 || !canAfford('beacon')) return;\r
        const front = mine.reduce((best, b) => (tiles(b, prize) < tiles(best, prize) ? b : best));\r
        if (god.cast('beacon', front.tx, front.ty).ok) {\r
            god.log(\`massing at (\${front.tx}, \${front.ty}) to face the enemy\`);\r
        }\r
    });\r
\r
// --- War ----------------------------------------------------------------------\r
\r
// People in our buildings and walking about. We only see the enemy's buildings,\r
// so the enemy is counted by the people in them.\r
const ourPeople = () => god.myBuildings().reduce((n, b) => n + b.population, 0) + god.myWalkers().length;\r
const theirPeople = () => god.enemyBuildings().reduce((n, b) => n + b.population, 0);\r
\r
// Read the war: hold back while behind, go all out once ahead. It decides from\r
// what it sees now, so it carries on the same after a saved game is loaded.\r
fromEvent(god, 'tick')\r
    .pipe(filter(({ tick }) => (tick + god.tribe + POLICY_PHASE) % POLICY_EVERY === 0))\r
    .subscribe(() => {\r
        const ahead = ourPeople() >= theirPeople() * AHEAD_BY;\r
        const want = ahead ? ALL_OUT : HOLD_BACK;\r
        const now = god.policy;\r
        if (now.raidAfter === want.raidAfter && now.raidRange === want.raidRange) return;\r
        if (god.setPolicy(want).ok) god.log(ahead ? 'we outnumber them: all out' : 'we are behind: holding back');\r
    });\r
\r
// Attack: every ORDER_EVERY ticks, send one strong homeless walker against the\r
// nearest enemy building it can beat (more strength than the building has people).\r
fromEvent(god, 'tick')\r
    .pipe(\r
        filter(({ tick }) => (tick + god.tribe) % ORDER_EVERY === 0),\r
        filter(() => god.mana >= ORDER_ABOVE),\r
    )\r
    .subscribe(() => {\r
        const targets = god.enemyBuildings();\r
        if (targets.length === 0) return;\r
        const free = god.myWalkers()\r
            .filter((w) => !w.ordered && w.homelessTicks >= MIN_HOMELESS)\r
            .sort((a, b) => b.strength - a.strength);\r
        for (const walker of free) {\r
            const here = { tx: walker.tileX, ty: walker.tileY };\r
            const beatable = targets.filter((b) => b.population < walker.strength && tiles(b, here) <= ORDER_RANGE);\r
            if (beatable.length === 0) continue;\r
            const target = beatable.reduce((best, b) => (tiles(b, here) < tiles(best, here) ? b : best));\r
            if (god.order(walker, target.tx, target.ty).ok) {\r
                god.log(\`walker \${walker.id} (\${walker.strength}) marches on (\${target.tx}, \${target.ty})\`);\r
            }\r
            return; // one order per decision\r
        }\r
    });\r
`,Z={hermit:we,builder:Ee,raider:ve,strangler:Se},Re=[{name:"hermit",label:"Hermit",style:"keeps to itself, casts nothing"},{name:"builder",label:"Builder",style:"grows its towns, strikes now and then"},{name:"raider",label:"Raider",style:"sends walkers to take your towns"},{name:"strangler",label:"Strangler",style:"swamps your towns, raids once ahead"}],Te="builder";function Ae(n){const e=Z[n];if(e===void 0)throw new RangeError(`unknown persona "${n}"`);return e}function yt(n){return n.kind==="script"?n.source:n.kind==="ai"?Ae(n.persona):null}const T=["continent","archipelago","twin","lagoon"],ee={continent:"Continent",archipelago:"Archipelago",twin:"Twin isles",lagoon:"Lagoon"};function te(n){return typeof n=="string"&&T.includes(n)}const B=1,ne=3,_="save:";function Oe(){try{return globalThis.localStorage??null}catch{return null}}class re{constructor(e=Oe()){this.storage=e}save(e,t,r,s=new Date){if(!this.storage||!L(e))return!1;const o={version:B,savedAt:s.toISOString(),options:t,world:r};try{return this.storage.setItem(_+e,JSON.stringify(o)),!0}catch{return!1}}load(e){if(!this.storage||!L(e))return null;try{const t=this.storage.getItem(_+e);if(!t)return null;const r=JSON.parse(t);return(r==null?void 0:r.version)!==B||!r.world||!r.options?null:r}catch{return null}}list(){const e=[];for(let t=1;t<=ne;t++){const r=this.load(t);e.push(r?{slot:t,savedAt:r.savedAt,tick:r.world.tick,options:r.options}:null)}return e}remove(e){if(!(!this.storage||!L(e)))try{this.storage.removeItem(_+e)}catch{}}}function L(n){return Number.isInteger(n)&&n>=1&&n<=ne}function _e(n){const e=Math.floor(n.tick/10),t=`${Math.floor(e/60)}:${String(e%60).padStart(2,"0")}`,r=te(n.options.mapKind)?`${ee[n.options.mapKind]} `:"";return`${t} played · ${r}${n.options.mapSize}×${n.options.mapSize} · seed ${n.options.seed}`}const se="godScript",Le=250;class kt{constructor(e,t,r,s=document.body,o={}){l(this,"root");l(this,"editor");l(this,"runButton");l(this,"stopButton");l(this,"stateLabel");l(this,"logView");l(this,"generation",0);l(this,"shownLogLines",-1);l(this,"shownLastLine","");l(this,"lastRefresh",-1/0);this.god=e,this.script=t;const i=o.storageKey===void 0?se:o.storageKey;this.root=document.createElement("div"),this.root.className="script-panel collapsed",this.root.innerHTML=`
            <button type="button" class="sp-toggle" title="${o.title??"Script your god"}">${o.toggleLabel??"⟨/⟩ Script"}</button>
            <div class="sp-body">
                <div class="sp-head">
                    <strong>${o.title??"Your god's script"}</strong>
                    <span class="sp-state" data-id="state">stopped</span>
                </div>
                <textarea class="sp-editor" data-id="editor" spellcheck="false" wrap="off"
                    aria-label="Script source"></textarea>
                <div class="sp-actions">
                    <button type="button" data-id="run">Run</button>
                    <button type="button" data-id="stop">Stop</button>
                    <button type="button" data-id="example" class="sp-quiet">${o.exampleLabel??"Load example"}</button>
                </div>
                <pre class="sp-log" data-id="log" aria-label="Script log"></pre>
            </div>`,s.appendChild(this.root);const a=d=>this.root.querySelector(`[data-id="${d}"]`);this.editor=a("editor"),this.runButton=a("run"),this.stopButton=a("stop"),this.stateLabel=a("state"),this.logView=a("log");const c=d=>{i&&Ie(i,d)};this.editor.value=o.initialSource??(i?xe(i):null)??r,this.editor.addEventListener("input",()=>c(this.editor.value)),this.editor.addEventListener("keydown",d=>{d.key==="Tab"&&(d.preventDefault(),this.editor.setRangeText("    ",this.editor.selectionStart,this.editor.selectionEnd,"end"),c(this.editor.value))}),this.root.querySelector(".sp-toggle").addEventListener("click",()=>{var h;this.root.classList.toggle("collapsed")===!1&&(this.lastRefresh=-1/0,(h=o.onOpen)==null||h.call(o))}),this.runButton.addEventListener("click",()=>this.run()),this.stopButton.addEventListener("click",()=>this.stop()),a("example").addEventListener("click",()=>{this.editor.value=r,c(r)}),this.showState(this.script.state)}collapse(){this.root.classList.add("collapsed")}hide(){this.collapse(),this.root.hidden=!0}run(){const e=++this.generation;this.showState("starting"),this.script.start(this.editor.value).then(t=>{e===this.generation&&this.showState(t)})}stop(){this.generation++,this.script.stop(),this.showState("stopped")}update(e){if(this.root.classList.contains("collapsed")||e-this.lastRefresh<Le)return;this.lastRefresh=e,this.stateLabel.dataset.state!=="starting"&&this.showState(this.script.state);const t=this.god.logs,r=t[t.length-1]??"";t.length===this.shownLogLines&&r===this.shownLastLine||(this.shownLogLines=t.length,this.shownLastLine=r,this.logView.textContent=t.slice(-60).join(`
`),this.logView.scrollTop=this.logView.scrollHeight)}showState(e){this.stateLabel.textContent=e,this.stateLabel.dataset.state=e,this.stopButton.disabled=e!=="running",this.runButton.textContent=e==="running"?"Restart":"Run"}}function xe(n){try{return localStorage.getItem(n)}catch{return null}}function Ie(n,e){try{localStorage.setItem(n,e)}catch{}}const S={beacon:20,earthquake:120,swamp:80,flood:400},wt=2,Me=4;function Et(n,e){var t;for(const r of n){const s=(t=e[r.tribe])==null?void 0:t.beacon;if(!s||r.isOrdered)continue;const o=r.seeking;if(o!==null&&(o.tx!==s.tx||o.ty!==s.ty))continue;Math.max(Math.abs(r.tileX-s.tx),Math.abs(r.tileY-s.ty))>Me&&r.seek(s.tx,s.ty)}}const R=3,Ce=30;function vt(n,e,t,r){const s=Math.max(0,e-R),o=Math.max(0,t-R),i=Math.min(n.size,e+1+R),a=Math.min(n.size,t+1+R);let c=0;for(let d=0;d<Ce;d++){const h=s+Math.floor(r()*(i-s+1)),u=o+Math.floor(r()*(a-o+1)),f=r()<.5,b=n.clone();(f?b.raise(h,u):b.lower(h,u))!==0&&Ne(n,b,s,o,i,a)&&(c+=f?n.raise(h,u):n.lower(h,u))}return c}function Ne(n,e,t,r,s,o){const i=n.maxHeight;for(let a=Math.max(0,r-i);a<=Math.min(n.size,o+i);a++)for(let c=Math.max(0,t-i);c<=Math.min(n.size,s+i);c++)if(!(c>=t&&c<=s&&a>=r&&a<=o)&&e.get(c,a)!==n.get(c,a))return!1;return!0}const oe=50,ze=500,St=.005;function Rt(n,e,t,r){return n.inBounds(e,t)?$e(n.clone(),e,t,r):0}function $e(n,e,t,r){return r==="raise"?n.raise(e,t):n.lower(e,t)}function Tt(n,e){const t=n.strength;return n.strength=0,t>e.population?(e.population=t-e.population,e.tribe=n.tribe,"captured"):(e.population-=t,e.population>0?"repelled":"razed")}const q=.5,ie=50,ae=12,At=10,Pe={raidAfter:ie,raidRange:ae};function Ot(n,e,t=()=>Pe){for(const r of n){const s=t(r.tribe);if(r.homelessTicks<s.raidAfter||r.isOrdered)continue;let o=null,i=s.raidRange+1;for(const a of e){if(a.tribe===r.tribe)continue;const c=Math.max(Math.abs(a.tx-r.tileX),Math.abs(a.ty-r.tileY));c<i&&(i=c,o=a)}o?r.seek(o.tx,o.ty):r.stopSeeking()}}function De(n,e){const t=Math.min(n.strength,e.strength);n.strength-=t,e.strength-=t}function _t(n,e,t){const r=new Map;for(const s of n){if(s.isDrowning)continue;const o=s.tileY*e+s.tileX,i=r.get(o);i?i.push(s):r.set(o,[s])}for(const s of n)if(!(s.strength<=0||s.isDrowning))for(let o=-1;o<=1&&s.strength>0;o++)for(let i=-1;i<=1&&s.strength>0;i++){const a=s.tileX+i,c=s.tileY+o;if(!(a<0||c<0||a>=e||c>=e))for(const d of r.get(c*e+a)??[]){if(d===s||d.tribe===s.tribe||d.strength<=0)continue;const h=s.x-d.x,u=s.y-d.y;if(!(h*h+u*u>=q*q)&&(t==null||t(s,d),De(s,d),s.strength<=0))break}}return n.filter(s=>s.strength>0)}const Ke=0,Lt=1,Ye=Object.freeze({raidAfter:ie,raidRange:ae,releaseShare:.5}),X=Object.freeze({raidAfter:[10,600],raidRange:[0,32],releaseShare:[.25,.75]});function xt(n,e){const t={...n};let r=!1;if(typeof e!="object"||e===null)return{policy:t,changed:r};for(const s of Object.keys(X)){if(!Object.hasOwn(e,s))continue;const o=e[s];if(typeof o!="number"||!Number.isFinite(o))continue;const[i,a]=X[s],c=s==="releaseShare"?o:Math.round(o);t[s]=Math.min(a,Math.max(i,c)),r=!0}return{policy:t,changed:r}}class It{constructor(e,t){l(this,"mana",oe);l(this,"beacon",null);l(this,"policy",{...Ye});this.id=e,this.controller=t}}const Mt=5,C=150,N=5,x=.1,He=.6,We=.15,U=20,z=[[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1],[1,1]];function E(n,e,t){return e<0||t<0||e>=n.size||t>=n.size?!1:n.get(e,t)>0&&n.get(e+1,t)>0&&n.get(e,t+1)>0&&n.get(e+1,t+1)>0}function A(n,e,t,r,s){return E(n,e+r,t+s)?r!==0&&s!==0?E(n,e+r,t)&&E(n,e,t+s):!0:!1}class le{constructor(e,t,r,s=1,o=Ke){l(this,"x");l(this,"y");l(this,"prevX");l(this,"prevY");l(this,"targetTx");l(this,"targetTy");l(this,"headingX",0);l(this,"headingY",0);l(this,"waitTicks",0);l(this,"settleDelay",0);l(this,"homelessTicks",0);l(this,"drowningTicks",0);l(this,"goal",null);l(this,"ordered",!1);this.id=e,this.strength=s,this.tribe=o,this.x=this.prevX=t+.5,this.y=this.prevY=r+.5,this.targetTx=t,this.targetTy=r}toSnapshot(){return{id:this.id,tribe:this.tribe,strength:this.strength,x:this.x,y:this.y,prevX:this.prevX,prevY:this.prevY,targetTx:this.targetTx,targetTy:this.targetTy,headingX:this.headingX,headingY:this.headingY,waitTicks:this.waitTicks,settleDelay:this.settleDelay,homelessTicks:this.homelessTicks,drowningTicks:this.drowningTicks,goal:this.goal?{...this.goal}:null,ordered:this.ordered}}static fromSnapshot(e){const t=new le(e.id,e.targetTx,e.targetTy,e.strength,e.tribe);return t.x=e.x,t.y=e.y,t.prevX=e.prevX,t.prevY=e.prevY,t.headingX=e.headingX,t.headingY=e.headingY,t.waitTicks=e.waitTicks,t.settleDelay=e.settleDelay,t.homelessTicks=e.homelessTicks,t.drowningTicks=e.drowningTicks??0,t.goal=e.goal?{...e.goal}:null,t.ordered=t.goal!==null&&e.ordered===!0,t}get ticksToNextLoss(){return C-this.homelessTicks%C}get isDrowning(){return this.drowningTicks>0}get ticksToNextDrownLoss(){return N-this.drowningTicks%N}get tileX(){return Math.floor(this.x)}get tileY(){return Math.floor(this.y)}step(e,t){if(this.prevX=this.x,this.prevY=this.y,E(e,this.targetTx,this.targetTy)||(this.targetTx=this.tileX,this.targetTy=this.tileY,this.headingX=this.headingY=0,this.waitTicks=0),this.waitTicks>0){this.waitTicks--;return}const r=this.targetTx+.5,s=this.targetTy+.5,o=r-this.x,i=s-this.y,a=Math.sqrt(o*o+i*i);if(a>x){this.x+=o/a*x,this.y+=i/a*x;return}this.x=r,this.y=s,this.chooseNextTile(e,t)}seek(e,t){this.goal={tx:e,ty:t},this.ordered=!1}order(e,t){this.goal={tx:e,ty:t},this.ordered=!0}get isOrdered(){return this.ordered}stopSeeking(){this.goal=null,this.ordered=!1}get seeking(){return this.goal}chooseNextTile(e,t){const r=this.targetTx,s=this.targetTy;if(this.goal&&r===this.goal.tx&&s===this.goal.ty&&this.stopSeeking(),this.goal&&this.stepTowardsGoal(e,t,this.goal))return;if(t()<We){this.waitTicks=1+Math.floor(t()*U);return}const o=(this.headingX!==0||this.headingY!==0)&&t()<He&&A(e,r,s,this.headingX,this.headingY);let i=this.headingX,a=this.headingY;if(!o){const c=z.filter(([d,h])=>A(e,r,s,d,h));if(c.length===0){this.headingX=this.headingY=0,this.waitTicks=U;return}[i,a]=c[Math.floor(t()*c.length)]}this.headingX=i,this.headingY=a,this.targetTx=r+i,this.targetTy=s+a}stepTowardsGoal(e,t,r){const s=Ge(e,this.targetTx,this.targetTy,r.tx,r.ty,t);if(!s)return this.stopSeeking(),!1;const[o,i]=s;return this.headingX=o,this.headingY=i,this.targetTx+=o,this.targetTy+=i,!0}}function Ge(n,e,t,r,s,o){if(!E(n,r,s))return null;const i=n.size,a=new Int32Array(i*i).fill(-1),c=new Int32Array(i*i);let d=0,h=0;a[s*i+r]=0,c[h++]=s*i+r;const u=t*i+e;for(;d<h&&a[u]<0;){const b=c[d++],p=b%i,k=(b-p)/i;for(const[w,G]of z){if(!A(n,p,k,w,G))continue;const O=(k+G)*i+(p+w);a[O]>=0||(a[O]=a[b]+1,c[h++]=O)}}if(a[u]<0||a[u]===0)return null;const f=z.filter(([b,p])=>A(n,e,t,b,p)&&a[(t+p)*i+(e+b)]===a[u]-1);return f[Math.floor(o()*f.length)]}function Ve(n){return e=>{var r;return(((r=[...n].find(([,s])=>s===e))==null?void 0:r[0])??"").replace(/^Digit|^Key/,"").replace("Escape","Esc").replace("Slash","?")||"—"}}const ce="seenHelp";function de(){try{return globalThis.localStorage??null}catch{return null}}function Be(n=de()){try{return(n==null?void 0:n.getItem(ce))==="1"}catch{return!1}}function qe(n=de()){try{n==null||n.setItem(ce,"1")}catch{}}const Xe=n=>`<kbd>${n}</kbd>`;function Ue(n){const e=r=>Xe(n(r)),t=(r,s,o,i)=>`<tr><td>${e(r)}</td><td>${s}</td><td>${o}</td><td>${i}</td></tr>`;return`
        <h3>The goal</h3>
        <p>Two tribes share the island: yours and the rival's. The game ends when only one is left.</p>

        <h3>How your tribe grows</h3>
        <ul>
            <li>Your people walk the island as <b>walkers</b>. When one finds <b>flat land</b>, it settles and builds.</li>
            <li>A <b>bigger walker carries more people</b>. Without a home, a walker loses one person every
                ${C/10} seconds and <b>pulses dark</b> just before; at one person, it is about to vanish.</li>
            <li>Walkers caught by <b>rising water</b> splash about, losing one person every ${N/10} seconds,
                so bigger walkers last longer. They wade out if land is next to them; otherwise <b>raise the land under them</b> to save the rest.</li>
            <li>The more flat land around a building, the bigger it grows, and bigger buildings hold more people.</li>
            <li><b>People living in buildings make mana</b> (walkers don't). You start with ${oe} and can hold ${ze}.</li>
        </ul>
        <p>So: <b>flatten land where your people are</b>, let them build, and spend the mana they give you.</p>

        <h3>Shaping the land</h3>
        <p>With <b>Shape land</b> (${e("toolShape")}): <b>left-click</b> a corner to raise it, <b>right-click</b> to lower it.
            Each corner that moves costs 1 mana; hover to see the cost.</p>

        <h3>Powers</h3>
        <p>Pick a power, then left-click where to cast it. Each pick casts once; right-click puts it away.</p>
        <table class="help-table">
            <tr><th>Key</th><th>Power</th><th>Mana</th><th></th></tr>
            ${t("toolBeacon","Beacon",S.beacon,"Your walkers gather around it.")}
            ${t("toolEarthquake","Earthquake",S.earthquake,"Breaks up flat land; buildings there shrink or collapse.")}
            ${t("toolSwamp","Swamp",S.swamp,"Open land nearby turns to swamp: walkers sink, nothing is built.")}
            ${t("toolFlood","Flood",S.flood,"Lowers the whole island one step. Low land goes under.")}
        </table>

        <h3>Camera</h3>
        <p><b>Drag</b> to move the camera: left-drag rotates, right-drag pans, the wheel zooms.
            Keys: ${e("panForward")}${e("panLeft")}${e("panBack")}${e("panRight")} pan,
            ${e("rotateLeft")} ${e("rotateRight")} rotate, ${e("zoomIn")} ${e("zoomOut")} zoom, ${e("resetView")} reset.
            Click the minimap to jump there.</p>

        <h3>Game</h3>
        <p>${e("pause")} pause, ${e("slower")} ${e("faster")} slower / faster, ${e("mute")} sound, 💾 save.</p>

        <h3>Tips</h3>
        <ul>
            <li>Early on, flatten the ground right around your first buildings.</li>
            <li>Small huts send out walkers more often, so they spread your tribe fast; big buildings send out
                more people overall and make more mana.</li>
            <li>Let mana build up for a Beacon or an Earthquake when you need one.</li>
            <li>Watch the rival's population in the top-left. If it pulls ahead, break up their land.</li>
        </ul>

        <p class="help-note">Want a script to play for you? Open the ⟨/⟩ Script panel in a game; see SCRIPTING.md.</p>`}class je{constructor(e,t=document.body,r={}){l(this,"root");this.options=r,this.root=document.createElement("div"),this.root.className="help-dialog",this.root.hidden=!0,this.root.innerHTML=`
            <div class="help-card" role="dialog" aria-label="How to play">
                <div class="help-head"><strong>How to play</strong>
                    <button type="button" data-id="close" class="help-close" title="Close">✕</button></div>
                <div class="help-body">${Ue(e)}</div>
            </div>`,t.appendChild(this.root),this.root.querySelector('[data-id="close"]').addEventListener("click",()=>this.close()),this.root.addEventListener("click",s=>{s.target===this.root&&this.close()}),window.addEventListener("keydown",s=>{this.isOpen&&s.code==="Escape"&&this.close()},{signal:r.signal})}get isOpen(){return!this.root.hidden}open(){qe(),this.root.hidden=!1,this.root.querySelector('[data-id="close"]').focus()}close(){var e,t;this.isOpen&&(this.root.hidden=!0,(t=(e=this.options).onClose)==null||t.call(e))}toggle(){this.isOpen?this.close():this.open()}}const $=["panForward","panBack","panLeft","panRight","rotateLeft","rotateRight","zoomIn","zoomOut","resetView","toolShape","toolBeacon","toolEarthquake","toolSwamp","toolFlood","pause","slower","faster","mute","command","help"],he={panForward:["KeyE","ArrowUp"],panBack:["KeyD","ArrowDown"],panLeft:["KeyS","ArrowLeft"],panRight:["KeyF","ArrowRight"],rotateLeft:["KeyW"],rotateRight:["KeyR"],zoomIn:["KeyQ","Equal","NumpadAdd"],zoomOut:["KeyA","Minus","NumpadSubtract"],resetView:["Home"],toolShape:["Digit1","Escape"],toolBeacon:["Digit2"],toolEarthquake:["Digit3"],toolSwamp:["Digit4"],toolFlood:["Digit5"],pause:["KeyP"],slower:["BracketLeft"],faster:["BracketRight"],mute:["KeyM"],command:["KeyC"],help:["Slash","F1"]},ue="keybindings";function Fe(n,e=he){const t={...e};if(!n)return t;let r;try{r=JSON.parse(n)}catch{return console.warn(`Ignoring invalid ${ue} JSON in localStorage`),t}if(typeof r!="object"||r===null)return t;for(const[s,o]of Object.entries(r)){if(!$.includes(s)){console.warn(`Ignoring unknown key binding action "${s}"`);continue}const i=Array.isArray(o)?o:[o];t[s]=i.filter(a=>typeof a=="string")}return t}function Je(n,e=he){const t=new Map,r=$.filter(o=>n[o]!==e[o]),s=$.filter(o=>n[o]===e[o]);for(const o of[...s,...r])for(const i of n[o])t.set(i,o);return t}function Qe(){let n=null;try{n=localStorage.getItem(ue)}catch{}return Je(Fe(n))}function Ct(n){const e=n.target;return!e||typeof e.tagName!="string"?!1:e.tagName==="INPUT"||e.tagName==="TEXTAREA"||e.isContentEditable}const P=5,Ze="ABCDEFGHJKMNPQRSTUVWXYZ";function et(n){const e=n.replace(/\s+/g,"").toUpperCase();if(e.length!==P)return null;for(const t of e)if(!Ze.includes(t))return null;return e}function Nt(n){return n.playerScript!==void 0?{kind:"script",source:n.playerScript}:{kind:"human"}}const I="custom",pe="rivalScript";function zt(n){return n.rivalScript!==void 0?{kind:"script",source:n.rivalScript}:{kind:"ai",persona:n.rivalPersona}}function H(){try{return globalThis.localStorage??null}catch{return null}}function ge(n,e){try{return(e==null?void 0:e.getItem(n))??null}catch{return null}}function tt(n=H()){return ge(pe,n)}function nt(n=H()){return ge(se,n)}function j(n,e=H()){try{e==null||e.setItem(pe,n)}catch{}}const rt=[{label:"Small",size:32},{label:"Normal",size:48},{label:"Large",size:64},{label:"Huge",size:128},{label:"Giant",size:192}],D=999999;function st(){return null}const ot="random";function it(n,e){return te(n)?n:T[e%T.length]}function at(n,e){return n.map(t=>`<option value="${t.name}"${t.name===e?" selected":""}>${t.label}: ${t.style}</option>`).join("")}function M(){return 1+Math.floor(Math.random()*D)}class lt{constructor(e,t,r,s=()=>{},o=new re,i=document.body){l(this,"root");l(this,"size");l(this,"land");l(this,"seed");l(this,"persona");l(this,"rivalScript");l(this,"player");l(this,"example");l(this,"help");this.onStart=r,this.onLoad=s,this.slots=o,this.root=document.createElement("div"),this.root.className="menu",this.root.hidden=!0,this.root.innerHTML=`
            <form class="menu-card">
                <h1>RxPop</h1>
                <p class="menu-tagline">Shape the land. Grow your people. Outlast the rival god.</p>
                <button type="button" class="menu-help" data-id="help">❔ How to play</button>
                <label>Island
                    <select data-id="size">
                        ${rt.map(d=>`<option value="${d.size}">${d.label} (${d.size}×${d.size})</option>`).join("")}
                    </select>
                </label>
                <label>Land
                    <select data-id="land">
                        <option value="${ot}">Random (the seed picks)</option>
                        ${T.map(d=>`<option value="${d}">${ee[d]}</option>`).join("")}
                    </select>
                </label>
                <label>Seed
                    <span class="menu-seed">
                        <input data-id="seed" type="number" min="1" max="${D}" step="1" required>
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
                        ${at(e.personas,e.selected)}
                        <option value="${I}">Custom script…</option>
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
                <div class="menu-online" data-id="online" hidden>
                    <div class="menu-saves-title">Play online against a friend</div>
                    <div class="menu-online-hint">Hosting uses the island, land and seed above. Rivals and scripts sit this one out.</div>
                    <div class="menu-online-row">
                        <button type="button" data-id="host">Host online game</button>
                        <input data-id="code" maxlength="${P+2}" placeholder="Code" aria-label="Game code" autocomplete="off">
                        <button type="button" data-id="join">Join</button>
                    </div>
                    <div class="menu-online-status" data-id="online-status" role="status"></div>
                    <button type="button" data-id="online-cancel" hidden>Cancel</button>
                </div>
                <div class="menu-saves" data-id="saves"></div>
            </form>`,i.appendChild(this.root),this.help=new je(Ve(Qe()),i);const a=d=>this.root.querySelector(`[data-id="${d}"]`);this.size=a("size"),this.land=a("land"),this.seed=a("seed"),this.persona=a("persona"),this.rivalScript=a("rival-script"),this.player=a("player"),this.example=t,this.rivalScript.value=tt()??t,this.rivalScript.addEventListener("input",()=>j(this.rivalScript.value)),a("rival-example").addEventListener("click",()=>{this.rivalScript.value=t,j(t)});const c=a("rival-script-box");this.persona.addEventListener("change",()=>{c.hidden=this.persona.value!==I}),this.size.value="48",this.seed.value=String(M()),a("help").addEventListener("click",()=>this.help.open()),a("reroll").addEventListener("click",()=>{this.seed.value=String(M())}),this.root.querySelector("form").addEventListener("submit",d=>{d.preventDefault(),this.onStart(this.choice())})}show(){this.renderSaves(),this.root.hidden=!1,this.root.querySelector(".menu-start").focus(),Be()||this.help.open()}hide(){this.root.hidden=!0,this.help.close()}setStatus(e){this.root.querySelector('[data-id="status"]').textContent=e,this.root.querySelector(".menu-start").disabled=e!==""}enableOnline(e){const t=o=>this.root.querySelector(`[data-id="${o}"]`),r=t("code");t("online").hidden=!1,t("host").addEventListener("click",()=>{const{mapSize:o,mapKind:i,seed:a}=this.choice();e.host({mapSize:o,mapKind:i,seed:a})});const s=()=>{const o=et(r.value);if(!o){this.setOnlineStatus(`A game code is ${P} letters.`,!1);return}e.join(o)};t("join").addEventListener("click",s),r.addEventListener("keydown",o=>{o.key==="Enter"&&(o.preventDefault(),s())}),t("online-cancel").addEventListener("click",()=>e.cancel())}setOnlineStatus(e,t,r){const s=i=>this.root.querySelector(`[data-id="${i}"]`),o=s("online-status");o.textContent=e,r&&(o.append(" "),o.appendChild(document.createElement("b")).textContent=r);for(const i of["host","join","code"])s(i).disabled=t;this.root.querySelector(".menu-start").disabled=t,s("online-cancel").hidden=!t}renderSaves(){const e=this.root.querySelector('[data-id="saves"]'),t=this.slots.list().filter(r=>r!==null);e.hidden=t.length===0,e.innerHTML=t.length?'<div class="menu-saves-title">Continue a saved game</div>':"";for(const r of t){const s=document.createElement("button");s.type="button",s.className="menu-load",s.innerHTML=`<b>Slot ${r.slot}</b><span>${_e(r)}</span>`,s.title="Scripts restart when a game is loaded",s.addEventListener("click",()=>this.onLoad(r.slot)),e.appendChild(s)}}choice(){const e=Math.round(Number(this.seed.value)),t=Number.isFinite(e)&&e>=1?Math.min(e,D):M(),r=this.persona.value===I;return{mapSize:st()??Number(this.size.value),mapKind:it(this.land.value,t),seed:t,rivalPersona:this.persona.value,...r?{rivalScript:this.rivalScript.value}:{},...this.player.value==="script"?{playerScript:nt()??this.example}:{}}}}function ct(n){return dt(n.snapshot())}function dt(n){const e=JSON.stringify(n);let t=2166136261;for(let r=0;r<e.length;r++)t^=e.charCodeAt(r),t=Math.imul(t,16777619);return t>>>0}const ht=1,ut=3,pt=50;class W{constructor(e){l(this,"tribe",null);l(this,"code",null);l(this,"started",null);l(this,"ended",null);l(this,"resyncs",0);l(this,"listener",{});l(this,"inbox",[]);l(this,"resyncing",!1);l(this,"outbox",[]);this.socket=e,e.onopen=()=>{for(const t of this.outbox.splice(0))e.send(t)},e.onmessage=t=>this.receive(t.data),e.onclose=()=>this.finish({kind:"closed"}),e.onerror=()=>this.finish({kind:"closed"})}static connect(e){return new W(new WebSocket(e))}host(e){this.send({t:"host",settings:e})}join(e){this.send({t:"join",code:e})}sendCommand(e){this.ended||this.send({t:"cmd",command:e})}get buffered(){return this.inbox.length}advance(e){const t=this.inbox.length>ut?this.inbox.length-1:1;let r=Math.min(t,pt),s=0;for(;r>0&&this.inbox.length>0;){const o=this.inbox.shift();if(o.t==="snapshot"){e.restore(o.snapshot),this.resyncing=!1;continue}if(!(o.tick<=e.tick)){if(o.tick!==e.tick+1){this.requestResync();continue}for(const{tribe:i,command:a}of o.commands)e.queueCommand(i,a);e.step(),s++,r--,o.hash!==void 0&&!this.resyncing&&ct(e)!==o.hash&&this.requestResync()}}return s}close(){this.finish({kind:"closed"}),this.socket.close()}requestResync(){this.resyncing||(this.resyncing=!0,this.resyncs++,console.warn("online game: this copy of the world drifted from the server's; resyncing"),this.send({t:"resync"}))}send(e){const t=JSON.stringify(e);this.socket.readyState===ht?this.socket.send(t):this.outbox.push(t)}receive(e){var r,s,o,i;let t;try{t=JSON.parse(String(e))}catch{return}switch(t.t){case"room":this.code=t.code,this.tribe=t.tribe,(s=(r=this.listener).room)==null||s.call(r,t.code,t.tribe);break;case"start":this.started={settings:t.settings,snapshot:t.snapshot},(i=(o=this.listener).start)==null||i.call(o,t.settings,t.snapshot);break;case"tick":case"snapshot":this.inbox.push(t);break;case"left":this.finish({kind:"left",tribe:t.tribe});break;case"error":this.finish({kind:"error",reason:t.reason});break}}finish(e){var t,r;this.ended||(this.ended=e,(r=(t=this.listener).end)==null||r.call(t,e))}}function gt(n,e){const t=new URL((e==null?void 0:e.trim())||"ws",n);if(t.protocol==="https:")t.protocol="wss:";else if(t.protocol==="http:")t.protocol="ws:";else if(t.protocol!=="ws:"&&t.protocol!=="wss:")throw new Error(`the game server address must be ws://, wss://, http:// or https://, not ${t.protocol}`);return t.hash="",t.toString()}function ft(n,e){var r;return((r=n.querySelector('meta[name="rxpop-server"]'))==null?void 0:r.content.trim())||(e==null?void 0:e.trim())||null}const F=document.getElementById("app"),bt=ke(()=>import("./game-Dd1-cRET.js"),__vite__mapDeps([0,1]),import.meta.url),J=new re;let y=null,v=null;const g=new lt({personas:Re,selected:Te},Z.builder,n=>void K({...n,onPlayAgain:Y}),n=>{const e=J.load(n);e&&K({...e.options,snapshot:e.world,onPlayAgain:Y})},J);let m=null;g.enableOnline({host:n=>Q(e=>e.host(n)),join:n=>Q(e=>e.join(n)),cancel:()=>{m==null||m.close(),m=null,g.setOnlineStatus("",!1)}});function Q(n){m==null||m.close();let e;try{e=gt(location.href,ft(document,void 0))}catch(r){g.setOnlineStatus(String(r instanceof Error?r.message:r),!1);return}const t=W.connect(e);m=t,g.setOnlineStatus("Connecting…",!0),t.listener={room:(r,s)=>{s===0?g.setOnlineStatus("Tell your friend this code. The game starts when they join:",!0,r):g.setOnlineStatus("Joined. Starting…",!0)},start:(r,s)=>{m=null,g.setOnlineStatus("",!1),K({...r,rivalPersona:"online",snapshot:s,localTribe:t.tribe??0,online:t,onPlayAgain:Y})},end:r=>{if(m!==t)return;m=null;const s=r.kind==="error"?`Couldn't start: ${r.reason}.`:r.kind==="left"?"The other player left.":"Couldn't reach the game server.";g.setOnlineStatus(s,!1)}},n(t)}async function K(n){g.setStatus("Loading…");let e;try{e=await bt}catch(s){console.error(s),g.setStatus("The game could not be loaded. Check your connection and reload the page.");return}const{Game:t,createRenderer:r}=e;g.setStatus(""),g.hide(),y==null||y.dispose(),v??(v=r(F)),y=new t(v,F,n),y.start()}function Y(){y==null||y.dispose(),y=null,v==null||v.clear(),g.show()}g.show();export{kt as A,Z as B,Ve as C,Ye as D,je as H,St as M,Mt as O,Ke as P,ie as R,wt as S,It as T,le as W,$e as a,X as b,A as c,xt as d,At as e,Ot as f,ze as g,vt as h,E as i,S as j,Tt as k,N as l,C as m,Lt as n,yt as o,Et as p,re as q,_t as r,ne as s,Rt as t,_e as u,Qe as v,Ct as w,Nt as x,zt as y,ee as z};
