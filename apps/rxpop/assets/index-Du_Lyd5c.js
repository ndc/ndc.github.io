const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./game-CUWvjg6J.js","./three-bCKID5YF.js"])))=>i.map(i=>d[i]);
var ee=Object.defineProperty;var te=(n,e,t)=>e in n?ee(n,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):n[e]=t;var l=(n,e,t)=>te(n,typeof e!="symbol"?e+"":e,t);(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const o of document.querySelectorAll('link[rel="modulepreload"]'))r(o);new MutationObserver(o=>{for(const s of o)if(s.type==="childList")for(const i of s.addedNodes)i.tagName==="LINK"&&i.rel==="modulepreload"&&r(i)}).observe(document,{childList:!0,subtree:!0});function t(o){const s={};return o.integrity&&(s.integrity=o.integrity),o.referrerPolicy&&(s.referrerPolicy=o.referrerPolicy),o.crossOrigin==="use-credentials"?s.credentials="include":o.crossOrigin==="anonymous"?s.credentials="omit":s.credentials="same-origin",s}function r(o){if(o.ep)return;o.ep=!0;const s=t(o);fetch(o.href,s)}})();const ne="modulepreload",re=function(n,e){return new URL(n,e).href},C={},oe=function(e,t,r){let o=Promise.resolve();if(t&&t.length>0){let i=function(h){return Promise.all(h.map(p=>Promise.resolve(p).then(m=>({status:"fulfilled",value:m}),m=>({status:"rejected",reason:m}))))};const a=document.getElementsByTagName("link"),c=document.querySelector("meta[property=csp-nonce]"),d=(c==null?void 0:c.nonce)||(c==null?void 0:c.getAttribute("nonce"));o=i(t.map(h=>{if(h=re(h,r),h in C)return;C[h]=!0;const p=h.endsWith(".css"),m=p?'[rel="stylesheet"]':"";if(!!r)for(let y=a.length-1;y>=0;y--){const E=a[y];if(E.href===h&&(!p||E.rel==="stylesheet"))return}else if(document.querySelector(`link[href="${h}"]${m}`))return;const b=document.createElement("link");if(b.rel=p?"stylesheet":ne,p||(b.as="script"),b.crossOrigin="",b.href=h,d&&b.setAttribute("nonce",d),document.head.appendChild(b),p)return new Promise((y,E)=>{b.addEventListener("load",y),b.addEventListener("error",()=>E(new Error(`Unable to preload CSS for ${h}`)))})}))}function s(i){const a=new Event("vite:preloadError",{cancelable:!0});if(a.payload=i,window.dispatchEvent(a),!a.defaultPrevented)throw i}return o.then(i=>{for(const a of i||[])a.status==="rejected"&&s(a.reason);return e().catch(s)})},se=`// ============================================================================\r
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
`,ie=`// ============================================================================\r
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
`,ae=`// ============================================================================\r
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
`,le=`// ============================================================================\r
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
`,W={hermit:se,builder:ie,raider:ae,strangler:le},de=[{name:"hermit",label:"Hermit",style:"keeps to itself, casts nothing"},{name:"builder",label:"Builder",style:"grows its towns, strikes now and then"},{name:"raider",label:"Raider",style:"sends walkers to take your towns"},{name:"strangler",label:"Strangler",style:"swamps your towns, raids once ahead"}],ce="builder";function he(n){const e=W[n];if(e===void 0)throw new RangeError(`unknown persona "${n}"`);return e}function Je(n){return n.kind==="script"?n.source:n.kind==="ai"?he(n.persona):null}const R=["continent","archipelago","twin","lagoon"],Y={continent:"Continent",archipelago:"Archipelago",twin:"Twin isles",lagoon:"Lagoon"};function B(n){return typeof n=="string"&&R.includes(n)}const P=1,G=3,A="save:";function ue(){try{return globalThis.localStorage??null}catch{return null}}class q{constructor(e=ue()){this.storage=e}save(e,t,r,o=new Date){if(!this.storage||!O(e))return!1;const s={version:P,savedAt:o.toISOString(),options:t,world:r};try{return this.storage.setItem(A+e,JSON.stringify(s)),!0}catch{return!1}}load(e){if(!this.storage||!O(e))return null;try{const t=this.storage.getItem(A+e);if(!t)return null;const r=JSON.parse(t);return(r==null?void 0:r.version)!==P||!r.world||!r.options?null:r}catch{return null}}list(){const e=[];for(let t=1;t<=G;t++){const r=this.load(t);e.push(r?{slot:t,savedAt:r.savedAt,tick:r.world.tick,options:r.options}:null)}return e}remove(e){if(!(!this.storage||!O(e)))try{this.storage.removeItem(A+e)}catch{}}}function O(n){return Number.isInteger(n)&&n>=1&&n<=G}function pe(n){const e=Math.floor(n.tick/10),t=`${Math.floor(e/60)}:${String(e%60).padStart(2,"0")}`,r=B(n.options.mapKind)?`${Y[n.options.mapKind]} `:"";return`${t} played · ${r}${n.options.mapSize}×${n.options.mapSize} · seed ${n.options.seed}`}const U="godScript",ge=250;class Qe{constructor(e,t,r,o=document.body,s={}){l(this,"root");l(this,"editor");l(this,"runButton");l(this,"stopButton");l(this,"stateLabel");l(this,"logView");l(this,"generation",0);l(this,"shownLogLines",-1);l(this,"shownLastLine","");l(this,"lastRefresh",-1/0);this.god=e,this.script=t;const i=s.storageKey===void 0?U:s.storageKey;this.root=document.createElement("div"),this.root.className="script-panel collapsed",this.root.innerHTML=`
            <button type="button" class="sp-toggle" title="${s.title??"Script your god"}">${s.toggleLabel??"⟨/⟩ Script"}</button>
            <div class="sp-body">
                <div class="sp-head">
                    <strong>${s.title??"Your god's script"}</strong>
                    <span class="sp-state" data-id="state">stopped</span>
                </div>
                <textarea class="sp-editor" data-id="editor" spellcheck="false" wrap="off"
                    aria-label="Script source"></textarea>
                <div class="sp-actions">
                    <button type="button" data-id="run">Run</button>
                    <button type="button" data-id="stop">Stop</button>
                    <button type="button" data-id="example" class="sp-quiet">${s.exampleLabel??"Load example"}</button>
                </div>
                <pre class="sp-log" data-id="log" aria-label="Script log"></pre>
            </div>`,o.appendChild(this.root);const a=d=>this.root.querySelector(`[data-id="${d}"]`);this.editor=a("editor"),this.runButton=a("run"),this.stopButton=a("stop"),this.stateLabel=a("state"),this.logView=a("log");const c=d=>{i&&me(i,d)};this.editor.value=s.initialSource??(i?fe(i):null)??r,this.editor.addEventListener("input",()=>c(this.editor.value)),this.editor.addEventListener("keydown",d=>{d.key==="Tab"&&(d.preventDefault(),this.editor.setRangeText("    ",this.editor.selectionStart,this.editor.selectionEnd,"end"),c(this.editor.value))}),this.root.querySelector(".sp-toggle").addEventListener("click",()=>{var h;this.root.classList.toggle("collapsed")===!1&&(this.lastRefresh=-1/0,(h=s.onOpen)==null||h.call(s))}),this.runButton.addEventListener("click",()=>this.run()),this.stopButton.addEventListener("click",()=>this.stop()),a("example").addEventListener("click",()=>{this.editor.value=r,c(r)}),this.showState(this.script.state)}collapse(){this.root.classList.add("collapsed")}hide(){this.collapse(),this.root.hidden=!0}run(){const e=++this.generation;this.showState("starting"),this.script.start(this.editor.value).then(t=>{e===this.generation&&this.showState(t)})}stop(){this.generation++,this.script.stop(),this.showState("stopped")}update(e){if(this.root.classList.contains("collapsed")||e-this.lastRefresh<ge)return;this.lastRefresh=e,this.stateLabel.dataset.state!=="starting"&&this.showState(this.script.state);const t=this.god.logs,r=t[t.length-1]??"";t.length===this.shownLogLines&&r===this.shownLastLine||(this.shownLogLines=t.length,this.shownLastLine=r,this.logView.textContent=t.slice(-60).join(`
`),this.logView.scrollTop=this.logView.scrollHeight)}showState(e){this.stateLabel.textContent=e,this.stateLabel.dataset.state=e,this.stopButton.disabled=e!=="running",this.runButton.textContent=e==="running"?"Restart":"Run"}}function fe(n){try{return localStorage.getItem(n)}catch{return null}}function me(n,e){try{localStorage.setItem(n,e)}catch{}}const v={beacon:20,earthquake:120,swamp:80,flood:400},Ze=2,be=4;function et(n,e){var t;for(const r of n){const o=(t=e[r.tribe])==null?void 0:t.beacon;if(!o||r.isOrdered)continue;const s=r.seeking;if(s!==null&&(s.tx!==o.tx||s.ty!==o.ty))continue;Math.max(Math.abs(r.tileX-o.tx),Math.abs(r.tileY-o.ty))>be&&r.seek(o.tx,o.ty)}}const S=3,ye=30;function tt(n,e,t,r){const o=Math.max(0,e-S),s=Math.max(0,t-S),i=Math.min(n.size,e+1+S),a=Math.min(n.size,t+1+S);let c=0;for(let d=0;d<ye;d++){const h=o+Math.floor(r()*(i-o+1)),p=s+Math.floor(r()*(a-s+1)),m=r()<.5,w=n.clone();(m?w.raise(h,p):w.lower(h,p))!==0&&ke(n,w,o,s,i,a)&&(c+=m?n.raise(h,p):n.lower(h,p))}return c}function ke(n,e,t,r,o,s){const i=n.maxHeight;for(let a=Math.max(0,r-i);a<=Math.min(n.size,s+i);a++)for(let c=Math.max(0,t-i);c<=Math.min(n.size,o+i);c++)if(!(c>=t&&c<=o&&a>=r&&a<=s)&&e.get(c,a)!==n.get(c,a))return!1;return!0}const we=50,Ee=500,nt=.005;function rt(n,e,t,r){return n.inBounds(e,t)?ve(n.clone(),e,t,r):0}function ve(n,e,t,r){return r==="raise"?n.raise(e,t):n.lower(e,t)}function Se(n){return e=>{var r;return(((r=[...n].find(([,o])=>o===e))==null?void 0:r[0])??"").replace(/^Digit|^Key/,"").replace("Escape","Esc").replace("Slash","?")||"—"}}const j="seenHelp";function F(){try{return globalThis.localStorage??null}catch{return null}}function Re(n=F()){try{return(n==null?void 0:n.getItem(j))==="1"}catch{return!1}}function Ae(n=F()){try{n==null||n.setItem(j,"1")}catch{}}const Oe=n=>`<kbd>${n}</kbd>`;function _e(n){const e=r=>Oe(n(r)),t=(r,o,s,i)=>`<tr><td>${e(r)}</td><td>${o}</td><td>${s}</td><td>${i}</td></tr>`;return`
        <h3>The goal</h3>
        <p>Two tribes share the island: yours and the rival's. The game ends when only one is left.</p>

        <h3>How your tribe grows</h3>
        <ul>
            <li>Your people walk the island as <b>walkers</b>. When one finds <b>flat land</b>, it settles and builds.</li>
            <li>The more flat land around a building, the bigger it grows, and bigger buildings hold more people.</li>
            <li><b>People living in buildings make mana</b> (walkers don't). You start with ${we} and can hold ${Ee}.</li>
        </ul>
        <p>So: <b>flatten land where your people are</b>, let them build, and spend the mana they give you.</p>

        <h3>Shaping the land</h3>
        <p>With <b>Shape land</b> (${e("toolShape")}): <b>left-click</b> a corner to raise it, <b>right-click</b> to lower it.
            Each corner that moves costs 1 mana; hover to see the cost.</p>

        <h3>Powers</h3>
        <p>Pick a power, then left-click where to cast it. Each pick casts once; right-click puts it away.</p>
        <table class="help-table">
            <tr><th>Key</th><th>Power</th><th>Mana</th><th></th></tr>
            ${t("toolBeacon","Beacon",v.beacon,"Your walkers gather around it.")}
            ${t("toolEarthquake","Earthquake",v.earthquake,"Breaks up flat land; buildings there shrink or collapse.")}
            ${t("toolSwamp","Swamp",v.swamp,"Open land nearby turns to swamp: walkers sink, nothing is built.")}
            ${t("toolFlood","Flood",v.flood,"Lowers the whole island one step. Low land goes under.")}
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

        <p class="help-note">Want a script to play for you? Open the ⟨/⟩ Script panel in a game; see SCRIPTING.md.</p>`}class Te{constructor(e,t=document.body,r={}){l(this,"root");this.options=r,this.root=document.createElement("div"),this.root.className="help-dialog",this.root.hidden=!0,this.root.innerHTML=`
            <div class="help-card" role="dialog" aria-label="How to play">
                <div class="help-head"><strong>How to play</strong>
                    <button type="button" data-id="close" class="help-close" title="Close">✕</button></div>
                <div class="help-body">${_e(e)}</div>
            </div>`,t.appendChild(this.root),this.root.querySelector('[data-id="close"]').addEventListener("click",()=>this.close()),this.root.addEventListener("click",o=>{o.target===this.root&&this.close()}),window.addEventListener("keydown",o=>{this.isOpen&&o.code==="Escape"&&this.close()},{signal:r.signal})}get isOpen(){return!this.root.hidden}open(){Ae(),this.root.hidden=!1,this.root.querySelector('[data-id="close"]').focus()}close(){var e,t;this.isOpen&&(this.root.hidden=!0,(t=(e=this.options).onClose)==null||t.call(e))}toggle(){this.isOpen?this.close():this.open()}}const L=["panForward","panBack","panLeft","panRight","rotateLeft","rotateRight","zoomIn","zoomOut","resetView","toolShape","toolBeacon","toolEarthquake","toolSwamp","toolFlood","pause","slower","faster","mute","command","help"],X={panForward:["KeyE","ArrowUp"],panBack:["KeyD","ArrowDown"],panLeft:["KeyS","ArrowLeft"],panRight:["KeyF","ArrowRight"],rotateLeft:["KeyW"],rotateRight:["KeyR"],zoomIn:["KeyQ","Equal","NumpadAdd"],zoomOut:["KeyA","Minus","NumpadSubtract"],resetView:["Home"],toolShape:["Digit1","Escape"],toolBeacon:["Digit2"],toolEarthquake:["Digit3"],toolSwamp:["Digit4"],toolFlood:["Digit5"],pause:["KeyP"],slower:["BracketLeft"],faster:["BracketRight"],mute:["KeyM"],command:["KeyC"],help:["Slash","F1"]},J="keybindings";function Le(n,e=X){const t={...e};if(!n)return t;let r;try{r=JSON.parse(n)}catch{return console.warn(`Ignoring invalid ${J} JSON in localStorage`),t}if(typeof r!="object"||r===null)return t;for(const[o,s]of Object.entries(r)){if(!L.includes(o)){console.warn(`Ignoring unknown key binding action "${o}"`);continue}const i=Array.isArray(s)?s:[s];t[o]=i.filter(a=>typeof a=="string")}return t}function Ie(n,e=X){const t=new Map,r=L.filter(s=>n[s]!==e[s]),o=L.filter(s=>n[s]===e[s]);for(const s of[...o,...r])for(const i of n[s])t.set(i,s);return t}function xe(){let n=null;try{n=localStorage.getItem(J)}catch{}return Ie(Le(n))}function ot(n){const e=n.target;return!e||typeof e.tagName!="string"?!1:e.tagName==="INPUT"||e.tagName==="TEXTAREA"||e.isContentEditable}const I=5,Me="ABCDEFGHJKMNPQRSTUVWXYZ";function ze(n){const e=n.replace(/\s+/g,"").toUpperCase();if(e.length!==I)return null;for(const t of e)if(!Me.includes(t))return null;return e}function st(n){return n.playerScript!==void 0?{kind:"script",source:n.playerScript}:{kind:"human"}}const _="custom",Q="rivalScript";function it(n){return n.rivalScript!==void 0?{kind:"script",source:n.rivalScript}:{kind:"ai",persona:n.rivalPersona}}function $(){try{return globalThis.localStorage??null}catch{return null}}function Z(n,e){try{return(e==null?void 0:e.getItem(n))??null}catch{return null}}function $e(n=$()){return Z(Q,n)}function Ne(n=$()){return Z(U,n)}function K(n,e=$()){try{e==null||e.setItem(Q,n)}catch{}}const Ce=[{label:"Small",size:32},{label:"Normal",size:48},{label:"Large",size:64},{label:"Huge",size:128},{label:"Giant",size:192}],x=999999;function Pe(){return null}const Ke="random";function De(n,e){return B(n)?n:R[e%R.length]}function He(n,e){return n.map(t=>`<option value="${t.name}"${t.name===e?" selected":""}>${t.label}: ${t.style}</option>`).join("")}function T(){return 1+Math.floor(Math.random()*x)}class Ve{constructor(e,t,r,o=()=>{},s=new q,i=document.body){l(this,"root");l(this,"size");l(this,"land");l(this,"seed");l(this,"persona");l(this,"rivalScript");l(this,"player");l(this,"example");l(this,"help");this.onStart=r,this.onLoad=o,this.slots=s,this.root=document.createElement("div"),this.root.className="menu",this.root.hidden=!0,this.root.innerHTML=`
            <form class="menu-card">
                <h1>RxPop</h1>
                <p class="menu-tagline">Shape the land. Grow your people. Outlast the rival god.</p>
                <button type="button" class="menu-help" data-id="help">❔ How to play</button>
                <label>Island
                    <select data-id="size">
                        ${Ce.map(d=>`<option value="${d.size}">${d.label} (${d.size}×${d.size})</option>`).join("")}
                    </select>
                </label>
                <label>Land
                    <select data-id="land">
                        <option value="${Ke}">Random (the seed picks)</option>
                        ${R.map(d=>`<option value="${d}">${Y[d]}</option>`).join("")}
                    </select>
                </label>
                <label>Seed
                    <span class="menu-seed">
                        <input data-id="seed" type="number" min="1" max="${x}" step="1" required>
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
                        ${He(e.personas,e.selected)}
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
                <div class="menu-online" data-id="online" hidden>
                    <div class="menu-saves-title">Play online against a friend</div>
                    <div class="menu-online-hint">Hosting uses the island, land and seed above. Rivals and scripts sit this one out.</div>
                    <div class="menu-online-row">
                        <button type="button" data-id="host">Host online game</button>
                        <input data-id="code" maxlength="${I+2}" placeholder="Code" aria-label="Game code" autocomplete="off">
                        <button type="button" data-id="join">Join</button>
                    </div>
                    <div class="menu-online-status" data-id="online-status" role="status"></div>
                    <button type="button" data-id="online-cancel" hidden>Cancel</button>
                </div>
                <div class="menu-saves" data-id="saves"></div>
            </form>`,i.appendChild(this.root),this.help=new Te(Se(xe()),i);const a=d=>this.root.querySelector(`[data-id="${d}"]`);this.size=a("size"),this.land=a("land"),this.seed=a("seed"),this.persona=a("persona"),this.rivalScript=a("rival-script"),this.player=a("player"),this.example=t,this.rivalScript.value=$e()??t,this.rivalScript.addEventListener("input",()=>K(this.rivalScript.value)),a("rival-example").addEventListener("click",()=>{this.rivalScript.value=t,K(t)});const c=a("rival-script-box");this.persona.addEventListener("change",()=>{c.hidden=this.persona.value!==_}),this.size.value="48",this.seed.value=String(T()),a("help").addEventListener("click",()=>this.help.open()),a("reroll").addEventListener("click",()=>{this.seed.value=String(T())}),this.root.querySelector("form").addEventListener("submit",d=>{d.preventDefault(),this.onStart(this.choice())})}show(){this.renderSaves(),this.root.hidden=!1,this.root.querySelector(".menu-start").focus(),Re()||this.help.open()}hide(){this.root.hidden=!0,this.help.close()}setStatus(e){this.root.querySelector('[data-id="status"]').textContent=e,this.root.querySelector(".menu-start").disabled=e!==""}enableOnline(e){const t=s=>this.root.querySelector(`[data-id="${s}"]`),r=t("code");t("online").hidden=!1,t("host").addEventListener("click",()=>{const{mapSize:s,mapKind:i,seed:a}=this.choice();e.host({mapSize:s,mapKind:i,seed:a})});const o=()=>{const s=ze(r.value);if(!s){this.setOnlineStatus(`A game code is ${I} letters.`,!1);return}e.join(s)};t("join").addEventListener("click",o),r.addEventListener("keydown",s=>{s.key==="Enter"&&(s.preventDefault(),o())}),t("online-cancel").addEventListener("click",()=>e.cancel())}setOnlineStatus(e,t,r){const o=i=>this.root.querySelector(`[data-id="${i}"]`),s=o("online-status");s.textContent=e,r&&(s.append(" "),s.appendChild(document.createElement("b")).textContent=r);for(const i of["host","join","code"])o(i).disabled=t;this.root.querySelector(".menu-start").disabled=t,o("online-cancel").hidden=!t}renderSaves(){const e=this.root.querySelector('[data-id="saves"]'),t=this.slots.list().filter(r=>r!==null);e.hidden=t.length===0,e.innerHTML=t.length?'<div class="menu-saves-title">Continue a saved game</div>':"";for(const r of t){const o=document.createElement("button");o.type="button",o.className="menu-load",o.innerHTML=`<b>Slot ${r.slot}</b><span>${pe(r)}</span>`,o.title="Scripts restart when a game is loaded",o.addEventListener("click",()=>this.onLoad(r.slot)),e.appendChild(o)}}choice(){const e=Math.round(Number(this.seed.value)),t=Number.isFinite(e)&&e>=1?Math.min(e,x):T(),r=this.persona.value===_;return{mapSize:Pe()??Number(this.size.value),mapKind:De(this.land.value,t),seed:t,rivalPersona:this.persona.value,...r?{rivalScript:this.rivalScript.value}:{},...this.player.value==="script"?{playerScript:Ne()??this.example}:{}}}}function We(n){return Ye(n.snapshot())}function Ye(n){const e=JSON.stringify(n);let t=2166136261;for(let r=0;r<e.length;r++)t^=e.charCodeAt(r),t=Math.imul(t,16777619);return t>>>0}const Be=1,Ge=3,qe=50;class N{constructor(e){l(this,"tribe",null);l(this,"code",null);l(this,"started",null);l(this,"ended",null);l(this,"resyncs",0);l(this,"listener",{});l(this,"inbox",[]);l(this,"resyncing",!1);l(this,"outbox",[]);this.socket=e,e.onopen=()=>{for(const t of this.outbox.splice(0))e.send(t)},e.onmessage=t=>this.receive(t.data),e.onclose=()=>this.finish({kind:"closed"}),e.onerror=()=>this.finish({kind:"closed"})}static connect(e){return new N(new WebSocket(e))}host(e){this.send({t:"host",settings:e})}join(e){this.send({t:"join",code:e})}sendCommand(e){this.ended||this.send({t:"cmd",command:e})}get buffered(){return this.inbox.length}advance(e){const t=this.inbox.length>Ge?this.inbox.length-1:1;let r=Math.min(t,qe),o=0;for(;r>0&&this.inbox.length>0;){const s=this.inbox.shift();if(s.t==="snapshot"){e.restore(s.snapshot),this.resyncing=!1;continue}if(!(s.tick<=e.tick)){if(s.tick!==e.tick+1){this.requestResync();continue}for(const{tribe:i,command:a}of s.commands)e.queueCommand(i,a);e.step(),o++,r--,s.hash!==void 0&&!this.resyncing&&We(e)!==s.hash&&this.requestResync()}}return o}close(){this.finish({kind:"closed"}),this.socket.close()}requestResync(){this.resyncing||(this.resyncing=!0,this.resyncs++,console.warn("online game: this copy of the world drifted from the server's; resyncing"),this.send({t:"resync"}))}send(e){const t=JSON.stringify(e);this.socket.readyState===Be?this.socket.send(t):this.outbox.push(t)}receive(e){var r,o,s,i;let t;try{t=JSON.parse(String(e))}catch{return}switch(t.t){case"room":this.code=t.code,this.tribe=t.tribe,(o=(r=this.listener).room)==null||o.call(r,t.code,t.tribe);break;case"start":this.started={settings:t.settings,snapshot:t.snapshot},(i=(s=this.listener).start)==null||i.call(s,t.settings,t.snapshot);break;case"tick":case"snapshot":this.inbox.push(t);break;case"left":this.finish({kind:"left",tribe:t.tribe});break;case"error":this.finish({kind:"error",reason:t.reason});break}}finish(e){var t,r;this.ended||(this.ended=e,(r=(t=this.listener).end)==null||r.call(t,e))}}function Ue(n,e){const t=new URL((e==null?void 0:e.trim())||"ws",n);if(t.protocol==="https:")t.protocol="wss:";else if(t.protocol==="http:")t.protocol="ws:";else if(t.protocol!=="ws:"&&t.protocol!=="wss:")throw new Error(`the game server address must be ws://, wss://, http:// or https://, not ${t.protocol}`);return t.hash="",t.toString()}function je(n,e){var r;return((r=n.querySelector('meta[name="rxpop-server"]'))==null?void 0:r.content.trim())||(e==null?void 0:e.trim())||null}const D=document.getElementById("app"),Fe=oe(()=>import("./game-CUWvjg6J.js"),__vite__mapDeps([0,1]),import.meta.url),H=new q;let f=null,k=null;const u=new Ve({personas:de,selected:ce},W.builder,n=>void M({...n,onPlayAgain:z}),n=>{const e=H.load(n);e&&M({...e.options,snapshot:e.world,onPlayAgain:z})},H);let g=null;u.enableOnline({host:n=>V(e=>e.host(n)),join:n=>V(e=>e.join(n)),cancel:()=>{g==null||g.close(),g=null,u.setOnlineStatus("",!1)}});function V(n){g==null||g.close();let e;try{e=Ue(location.href,je(document,void 0))}catch(r){u.setOnlineStatus(String(r instanceof Error?r.message:r),!1);return}const t=N.connect(e);g=t,u.setOnlineStatus("Connecting…",!0),t.listener={room:(r,o)=>{o===0?u.setOnlineStatus("Tell your friend this code. The game starts when they join:",!0,r):u.setOnlineStatus("Joined. Starting…",!0)},start:(r,o)=>{g=null,u.setOnlineStatus("",!1),M({...r,rivalPersona:"online",snapshot:o,localTribe:t.tribe??0,online:t,onPlayAgain:z})},end:r=>{if(g!==t)return;g=null;const o=r.kind==="error"?`Couldn't start: ${r.reason}.`:r.kind==="left"?"The other player left.":"Couldn't reach the game server.";u.setOnlineStatus(o,!1)}},n(t)}async function M(n){u.setStatus("Loading…");let e;try{e=await Fe}catch(o){console.error(o),u.setStatus("The game could not be loaded. Check your connection and reload the page.");return}const{Game:t,createRenderer:r}=e;u.setStatus(""),u.hide(),f==null||f.dispose(),k??(k=r(D)),f=new t(k,D,n),f.start()}function z(){f==null||f.dispose(),f=null,k==null||k.clear(),u.show()}u.show();export{Te as H,nt as M,v as P,we as S,ve as a,Ee as b,Ze as c,Je as d,tt as e,q as f,G as g,pe as h,ot as i,st as j,Y as k,xe as l,Qe as m,W as n,Se as o,et as p,it as r,rt as t};
