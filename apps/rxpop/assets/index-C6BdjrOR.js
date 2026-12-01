const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./game-B5n6nBHV.js","./three-bCKID5YF.js"])))=>i.map(i=>d[i]);
var j=Object.defineProperty;var J=(t,e,n)=>e in t?j(t,e,{enumerable:!0,configurable:!0,writable:!0,value:n}):t[e]=n;var c=(t,e,n)=>J(t,typeof e!="symbol"?e+"":e,n);(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const o of document.querySelectorAll('link[rel="modulepreload"]'))r(o);new MutationObserver(o=>{for(const i of o)if(i.type==="childList")for(const a of i.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&r(a)}).observe(document,{childList:!0,subtree:!0});function n(o){const i={};return o.integrity&&(i.integrity=o.integrity),o.referrerPolicy&&(i.referrerPolicy=o.referrerPolicy),o.crossOrigin==="use-credentials"?i.credentials="include":o.crossOrigin==="anonymous"?i.credentials="omit":i.credentials="same-origin",i}function r(o){if(o.ep)return;o.ep=!0;const i=n(o);fetch(o.href,i)}})();const Q="modulepreload",Z=function(t,e){return new URL(t,e).href},z={},ee=function(e,n,r){let o=Promise.resolve();if(n&&n.length>0){let a=function(u){return Promise.all(u.map(h=>Promise.resolve(h).then(g=>({status:"fulfilled",value:g}),g=>({status:"rejected",reason:g}))))};const s=document.getElementsByTagName("link"),d=document.querySelector("meta[property=csp-nonce]"),l=(d==null?void 0:d.nonce)||(d==null?void 0:d.getAttribute("nonce"));o=a(n.map(u=>{if(u=Z(u,r),u in z)return;z[u]=!0;const h=u.endsWith(".css"),g=h?'[rel="stylesheet"]':"";if(!!r)for(let m=s.length-1;m>=0;m--){const w=s[m];if(w.href===u&&(!h||w.rel==="stylesheet"))return}else if(document.querySelector(`link[href="${u}"]${g}`))return;const f=document.createElement("link");if(f.rel=h?"stylesheet":Q,h||(f.as="script"),f.crossOrigin="",f.href=u,l&&f.setAttribute("nonce",l),document.head.appendChild(f),h)return new Promise((m,w)=>{f.addEventListener("load",m),f.addEventListener("error",()=>w(new Error(`Unable to preload CSS for ${u}`)))})}))}function i(a){const s=new Event("vite:preloadError",{cancelable:!0});if(s.payload=a,window.dispatchEvent(s),!s.defaultPrevented)throw a}return o.then(a=>{for(const s of a||[])s.status==="rejected"&&i(s.reason);return e().catch(i)})},te=`// ============================================================================\r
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
`,ne=`// ============================================================================\r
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
`,re=`// ============================================================================\r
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
`,oe=`// ============================================================================\r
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
`,K={hermit:te,builder:ne,raider:re,strangler:oe},ie=[{name:"hermit",label:"Hermit",style:"keeps to itself, casts nothing"},{name:"builder",label:"Builder",style:"grows its towns, strikes now and then"},{name:"raider",label:"Raider",style:"sends walkers to take your towns"},{name:"strangler",label:"Strangler",style:"swamps your towns, raids once ahead"}],se="builder";function ae(t){const e=K[t];if(e===void 0)throw new RangeError(`unknown persona "${t}"`);return e}function Ke(t){return t.kind==="script"?t.source:t.kind==="ai"?ae(t.persona):null}const S=["continent","archipelago","twin","lagoon"],D={continent:"Continent",archipelago:"Archipelago",twin:"Twin isles",lagoon:"Lagoon"};function H(t){return typeof t=="string"&&S.includes(t)}const x=1,V=3,R="save:";function le(){try{return globalThis.localStorage??null}catch{return null}}class Y{constructor(e=le()){this.storage=e}save(e,n,r,o=new Date){if(!this.storage||!A(e))return!1;const i={version:x,savedAt:o.toISOString(),options:n,world:r};try{return this.storage.setItem(R+e,JSON.stringify(i)),!0}catch{return!1}}load(e){if(!this.storage||!A(e))return null;try{const n=this.storage.getItem(R+e);if(!n)return null;const r=JSON.parse(n);return(r==null?void 0:r.version)!==x||!r.world||!r.options?null:r}catch{return null}}list(){const e=[];for(let n=1;n<=V;n++){const r=this.load(n);e.push(r?{slot:n,savedAt:r.savedAt,tick:r.world.tick,options:r.options}:null)}return e}remove(e){if(!(!this.storage||!A(e)))try{this.storage.removeItem(R+e)}catch{}}}function A(t){return Number.isInteger(t)&&t>=1&&t<=V}function de(t){const e=Math.floor(t.tick/10),n=`${Math.floor(e/60)}:${String(e%60).padStart(2,"0")}`,r=H(t.options.mapKind)?`${D[t.options.mapKind]} `:"";return`${n} played · ${r}${t.options.mapSize}×${t.options.mapSize} · seed ${t.options.seed}`}const W="godScript",ce=250;class De{constructor(e,n,r,o=document.body,i={}){c(this,"root");c(this,"editor");c(this,"runButton");c(this,"stopButton");c(this,"stateLabel");c(this,"logView");c(this,"generation",0);c(this,"shownLogLines",-1);c(this,"shownLastLine","");c(this,"lastRefresh",-1/0);this.god=e,this.script=n;const a=i.storageKey===void 0?W:i.storageKey;this.root=document.createElement("div"),this.root.className="script-panel collapsed",this.root.innerHTML=`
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
            </div>`,o.appendChild(this.root);const s=l=>this.root.querySelector(`[data-id="${l}"]`);this.editor=s("editor"),this.runButton=s("run"),this.stopButton=s("stop"),this.stateLabel=s("state"),this.logView=s("log");const d=l=>{a&&he(a,l)};this.editor.value=i.initialSource??(a?ue(a):null)??r,this.editor.addEventListener("input",()=>d(this.editor.value)),this.editor.addEventListener("keydown",l=>{l.key==="Tab"&&(l.preventDefault(),this.editor.setRangeText("    ",this.editor.selectionStart,this.editor.selectionEnd,"end"),d(this.editor.value))}),this.root.querySelector(".sp-toggle").addEventListener("click",()=>{var u;this.root.classList.toggle("collapsed")===!1&&(this.lastRefresh=-1/0,(u=i.onOpen)==null||u.call(i))}),this.runButton.addEventListener("click",()=>this.run()),this.stopButton.addEventListener("click",()=>this.stop()),s("example").addEventListener("click",()=>{this.editor.value=r,d(r)}),this.showState(this.script.state)}collapse(){this.root.classList.add("collapsed")}run(){const e=++this.generation;this.showState("starting"),this.script.start(this.editor.value).then(n=>{e===this.generation&&this.showState(n)})}stop(){this.generation++,this.script.stop(),this.showState("stopped")}update(e){if(this.root.classList.contains("collapsed")||e-this.lastRefresh<ce)return;this.lastRefresh=e,this.stateLabel.dataset.state!=="starting"&&this.showState(this.script.state);const n=this.god.logs,r=n[n.length-1]??"";n.length===this.shownLogLines&&r===this.shownLastLine||(this.shownLogLines=n.length,this.shownLastLine=r,this.logView.textContent=n.slice(-60).join(`
`),this.logView.scrollTop=this.logView.scrollHeight)}showState(e){this.stateLabel.textContent=e,this.stateLabel.dataset.state=e,this.stopButton.disabled=e!=="running",this.runButton.textContent=e==="running"?"Restart":"Run"}}function ue(t){try{return localStorage.getItem(t)}catch{return null}}function he(t,e){try{localStorage.setItem(t,e)}catch{}}const E={beacon:20,earthquake:120,swamp:80,flood:400},He=2,pe=4;function Ve(t,e){var n;for(const r of t){const o=(n=e[r.tribe])==null?void 0:n.beacon;if(!o||r.isOrdered)continue;const i=r.seeking;if(i!==null&&(i.tx!==o.tx||i.ty!==o.ty))continue;Math.max(Math.abs(r.tileX-o.tx),Math.abs(r.tileY-o.ty))>pe&&r.seek(o.tx,o.ty)}}const v=3,ge=30;function Ye(t,e,n,r){const o=Math.max(0,e-v),i=Math.max(0,n-v),a=Math.min(t.size,e+1+v),s=Math.min(t.size,n+1+v);let d=0;for(let l=0;l<ge;l++){const u=o+Math.floor(r()*(a-o+1)),h=i+Math.floor(r()*(s-i+1)),g=r()<.5,y=t.clone();(g?y.raise(u,h):y.lower(u,h))!==0&&fe(t,y,o,i,a,s)&&(d+=g?t.raise(u,h):t.lower(u,h))}return d}function fe(t,e,n,r,o,i){const a=t.maxHeight;for(let s=Math.max(0,r-a);s<=Math.min(t.size,i+a);s++)for(let d=Math.max(0,n-a);d<=Math.min(t.size,o+a);d++)if(!(d>=n&&d<=o&&s>=r&&s<=i)&&e.get(d,s)!==t.get(d,s))return!1;return!0}const be=50,me=500,We=.005;function Be(t,e,n,r){return t.inBounds(e,n)?ke(t.clone(),e,n,r):0}function ke(t,e,n,r){return r==="raise"?t.raise(e,n):t.lower(e,n)}function ye(t){return e=>{var r;return(((r=[...t].find(([,o])=>o===e))==null?void 0:r[0])??"").replace(/^Digit|^Key/,"").replace("Escape","Esc").replace("Slash","?")||"—"}}const B="seenHelp";function G(){try{return globalThis.localStorage??null}catch{return null}}function we(t=G()){try{return(t==null?void 0:t.getItem(B))==="1"}catch{return!1}}function Ee(t=G()){try{t==null||t.setItem(B,"1")}catch{}}const ve=t=>`<kbd>${t}</kbd>`;function Se(t){const e=r=>ve(t(r)),n=(r,o,i,a)=>`<tr><td>${e(r)}</td><td>${o}</td><td>${i}</td><td>${a}</td></tr>`;return`
        <h3>The goal</h3>
        <p>Two tribes share the island: yours and the rival's. The game ends when only one is left.</p>

        <h3>How your tribe grows</h3>
        <ul>
            <li>Your people walk the island as <b>walkers</b>. When one finds <b>flat land</b>, it settles and builds.</li>
            <li>The more flat land around a building, the bigger it grows, and bigger buildings hold more people.</li>
            <li><b>People living in buildings make mana</b> (walkers don't). You start with ${be} and can hold ${me}.</li>
        </ul>
        <p>So: <b>flatten land where your people are</b>, let them build, and spend the mana they give you.</p>

        <h3>Shaping the land</h3>
        <p>With <b>Shape land</b> (${e("toolShape")}): <b>left-click</b> a corner to raise it, <b>right-click</b> to lower it.
            Each corner that moves costs 1 mana; hover to see the cost.</p>

        <h3>Powers</h3>
        <p>Pick a power, then left-click where to cast it. Each pick casts once; right-click puts it away.</p>
        <table class="help-table">
            <tr><th>Key</th><th>Power</th><th>Mana</th><th></th></tr>
            ${n("toolBeacon","Beacon",E.beacon,"Your walkers gather around it.")}
            ${n("toolEarthquake","Earthquake",E.earthquake,"Breaks up flat land; buildings there shrink or collapse.")}
            ${n("toolSwamp","Swamp",E.swamp,"Open land nearby turns to swamp: walkers sink, nothing is built.")}
            ${n("toolFlood","Flood",E.flood,"Lowers the whole island one step. Low land goes under.")}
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

        <p class="help-note">Want a script to play for you? Open the ⟨/⟩ Script panel in a game; see SCRIPTING.md.</p>`}class Re{constructor(e,n=document.body,r={}){c(this,"root");this.options=r,this.root=document.createElement("div"),this.root.className="help-dialog",this.root.hidden=!0,this.root.innerHTML=`
            <div class="help-card" role="dialog" aria-label="How to play">
                <div class="help-head"><strong>How to play</strong>
                    <button type="button" data-id="close" class="help-close" title="Close">✕</button></div>
                <div class="help-body">${Se(e)}</div>
            </div>`,n.appendChild(this.root),this.root.querySelector('[data-id="close"]').addEventListener("click",()=>this.close()),this.root.addEventListener("click",o=>{o.target===this.root&&this.close()}),window.addEventListener("keydown",o=>{this.isOpen&&o.code==="Escape"&&this.close()},{signal:r.signal})}get isOpen(){return!this.root.hidden}open(){Ee(),this.root.hidden=!1,this.root.querySelector('[data-id="close"]').focus()}close(){var e,n;this.isOpen&&(this.root.hidden=!0,(n=(e=this.options).onClose)==null||n.call(e))}toggle(){this.isOpen?this.close():this.open()}}const T=["panForward","panBack","panLeft","panRight","rotateLeft","rotateRight","zoomIn","zoomOut","resetView","toolShape","toolBeacon","toolEarthquake","toolSwamp","toolFlood","pause","slower","faster","mute","command","help"],q={panForward:["KeyE","ArrowUp"],panBack:["KeyD","ArrowDown"],panLeft:["KeyS","ArrowLeft"],panRight:["KeyF","ArrowRight"],rotateLeft:["KeyW"],rotateRight:["KeyR"],zoomIn:["KeyQ","Equal","NumpadAdd"],zoomOut:["KeyA","Minus","NumpadSubtract"],resetView:["Home"],toolShape:["Digit1","Escape"],toolBeacon:["Digit2"],toolEarthquake:["Digit3"],toolSwamp:["Digit4"],toolFlood:["Digit5"],pause:["KeyP"],slower:["BracketLeft"],faster:["BracketRight"],mute:["KeyM"],command:["KeyC"],help:["Slash","F1"]},U="keybindings";function Ae(t,e=q){const n={...e};if(!t)return n;let r;try{r=JSON.parse(t)}catch{return console.warn(`Ignoring invalid ${U} JSON in localStorage`),n}if(typeof r!="object"||r===null)return n;for(const[o,i]of Object.entries(r)){if(!T.includes(o)){console.warn(`Ignoring unknown key binding action "${o}"`);continue}const a=Array.isArray(i)?i:[i];n[o]=a.filter(s=>typeof s=="string")}return n}function _e(t,e=q){const n=new Map,r=T.filter(i=>t[i]!==e[i]),o=T.filter(i=>t[i]===e[i]);for(const i of[...o,...r])for(const a of t[i])n.set(a,i);return n}function Oe(){let t=null;try{t=localStorage.getItem(U)}catch{}return _e(Ae(t))}function Ge(t){const e=t.target;return!e||typeof e.tagName!="string"?!1:e.tagName==="INPUT"||e.tagName==="TEXTAREA"||e.isContentEditable}function qe(t){return t.playerScript!==void 0?{kind:"script",source:t.playerScript}:{kind:"human"}}const _="custom",F="rivalScript";function Ue(t){return t.rivalScript!==void 0?{kind:"script",source:t.rivalScript}:{kind:"ai",persona:t.rivalPersona}}function I(){try{return globalThis.localStorage??null}catch{return null}}function X(t,e){try{return(e==null?void 0:e.getItem(t))??null}catch{return null}}function Te(t=I()){return X(F,t)}function Le(t=I()){return X(W,t)}function M(t,e=I()){try{e==null||e.setItem(F,t)}catch{}}const Ie=[{label:"Small",size:32},{label:"Normal",size:48},{label:"Large",size:64},{label:"Huge",size:128},{label:"Giant",size:192}],L=999999;function ze(){return null}const xe="random";function Me(t,e){return H(t)?t:S[e%S.length]}function $e(t,e){return t.map(n=>`<option value="${n.name}"${n.name===e?" selected":""}>${n.label}: ${n.style}</option>`).join("")}function O(){return 1+Math.floor(Math.random()*L)}class Ne{constructor(e,n,r,o=()=>{},i=new Y,a=document.body){c(this,"root");c(this,"size");c(this,"land");c(this,"seed");c(this,"persona");c(this,"rivalScript");c(this,"player");c(this,"example");c(this,"help");this.onStart=r,this.onLoad=o,this.slots=i,this.root=document.createElement("div"),this.root.className="menu",this.root.hidden=!0,this.root.innerHTML=`
            <form class="menu-card">
                <h1>RxPop</h1>
                <p class="menu-tagline">Shape the land. Grow your people. Outlast the rival god.</p>
                <button type="button" class="menu-help" data-id="help">❔ How to play</button>
                <label>Island
                    <select data-id="size">
                        ${Ie.map(l=>`<option value="${l.size}">${l.label} (${l.size}×${l.size})</option>`).join("")}
                    </select>
                </label>
                <label>Land
                    <select data-id="land">
                        <option value="${xe}">Random (the seed picks)</option>
                        ${S.map(l=>`<option value="${l}">${D[l]}</option>`).join("")}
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
                        ${$e(e.personas,e.selected)}
                        <option value="${_}">Custom script…</option>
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
            </form>`,a.appendChild(this.root),this.help=new Re(ye(Oe()),a);const s=l=>this.root.querySelector(`[data-id="${l}"]`);this.size=s("size"),this.land=s("land"),this.seed=s("seed"),this.persona=s("persona"),this.rivalScript=s("rival-script"),this.player=s("player"),this.example=n,this.rivalScript.value=Te()??n,this.rivalScript.addEventListener("input",()=>M(this.rivalScript.value)),s("rival-example").addEventListener("click",()=>{this.rivalScript.value=n,M(n)});const d=s("rival-script-box");this.persona.addEventListener("change",()=>{d.hidden=this.persona.value!==_}),this.size.value="48",this.seed.value=String(O()),s("help").addEventListener("click",()=>this.help.open()),s("reroll").addEventListener("click",()=>{this.seed.value=String(O())}),this.root.querySelector("form").addEventListener("submit",l=>{l.preventDefault(),this.onStart(this.choice())})}show(){this.renderSaves(),this.root.hidden=!1,this.root.querySelector(".menu-start").focus(),we()||this.help.open()}hide(){this.root.hidden=!0,this.help.close()}setStatus(e){this.root.querySelector('[data-id="status"]').textContent=e,this.root.querySelector(".menu-start").disabled=e!==""}renderSaves(){const e=this.root.querySelector('[data-id="saves"]'),n=this.slots.list().filter(r=>r!==null);e.hidden=n.length===0,e.innerHTML=n.length?'<div class="menu-saves-title">Continue a saved game</div>':"";for(const r of n){const o=document.createElement("button");o.type="button",o.className="menu-load",o.innerHTML=`<b>Slot ${r.slot}</b><span>${de(r)}</span>`,o.title="Scripts restart when a game is loaded",o.addEventListener("click",()=>this.onLoad(r.slot)),e.appendChild(o)}}choice(){const e=Math.round(Number(this.seed.value)),n=Number.isFinite(e)&&e>=1?Math.min(e,L):O(),r=this.persona.value===_;return{mapSize:ze()??Number(this.size.value),mapKind:Me(this.land.value,n),seed:n,rivalPersona:this.persona.value,...r?{rivalScript:this.rivalScript.value}:{},...this.player.value==="script"?{playerScript:Le()??this.example}:{}}}}const $=document.getElementById("app"),Pe=ee(()=>import("./game-B5n6nBHV.js"),__vite__mapDeps([0,1]),import.meta.url),N=new Y;let p=null,k=null;const b=new Ne({personas:ie,selected:se},K.builder,t=>void P({...t,onPlayAgain:C}),t=>{const e=N.load(t);e&&P({...e.options,snapshot:e.world,onPlayAgain:C})},N);async function P(t){b.setStatus("Loading…");let e;try{e=await Pe}catch(o){console.error(o),b.setStatus("The game could not be loaded. Check your connection and reload the page.");return}const{Game:n,createRenderer:r}=e;b.setStatus(""),b.hide(),p==null||p.dispose(),k??(k=r($)),p=new n(k,$,t),p.start()}function C(){p==null||p.dispose(),p=null,k==null||k.clear(),b.show()}b.show();export{Re as H,We as M,E as P,be as S,ke as a,me as b,He as c,Ke as d,Ye as e,Y as f,V as g,de as h,Ge as i,qe as j,D as k,Oe as l,De as m,K as n,ye as o,Ve as p,Ue as r,Be as t};
