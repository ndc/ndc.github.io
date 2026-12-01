const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./game-4NcylZql.js","./three-bCKID5YF.js"])))=>i.map(i=>d[i]);
var G=Object.defineProperty;var H=(t,e,n)=>e in t?G(t,e,{enumerable:!0,configurable:!0,writable:!0,value:n}):t[e]=n;var l=(t,e,n)=>H(t,typeof e!="symbol"?e+"":e,n);(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const o of document.querySelectorAll('link[rel="modulepreload"]'))r(o);new MutationObserver(o=>{for(const s of o)if(s.type==="childList")for(const d of s.addedNodes)d.tagName==="LINK"&&d.rel==="modulepreload"&&r(d)}).observe(document,{childList:!0,subtree:!0});function n(o){const s={};return o.integrity&&(s.integrity=o.integrity),o.referrerPolicy&&(s.referrerPolicy=o.referrerPolicy),o.crossOrigin==="use-credentials"?s.credentials="include":o.crossOrigin==="anonymous"?s.credentials="omit":s.credentials="same-origin",s}function r(o){if(o.ep)return;o.ep=!0;const s=n(o);fetch(o.href,s)}})();const W="modulepreload",B=function(t,e){return new URL(t,e).href},O={},q=function(e,n,r){let o=Promise.resolve();if(n&&n.length>0){let d=function(c){return Promise.all(c.map(g=>Promise.resolve(g).then(f=>({status:"fulfilled",value:f}),f=>({status:"rejected",reason:f}))))};const i=document.getElementsByTagName("link"),u=document.querySelector("meta[property=csp-nonce]"),a=(u==null?void 0:u.nonce)||(u==null?void 0:u.getAttribute("nonce"));o=d(n.map(c=>{if(c=B(c,r),c in O)return;O[c]=!0;const g=c.endsWith(".css"),f=g?'[rel="stylesheet"]':"";if(!!r)for(let m=i.length-1;m>=0;m--){const y=i[m];if(y.href===c&&(!g||y.rel==="stylesheet"))return}else if(document.querySelector(`link[href="${c}"]${f}`))return;const p=document.createElement("link");if(p.rel=g?"stylesheet":W,g||(p.as="script"),p.crossOrigin="",p.href=c,a&&p.setAttribute("nonce",a),document.head.appendChild(p),g)return new Promise((m,y)=>{p.addEventListener("load",m),p.addEventListener("error",()=>y(new Error(`Unable to preload CSS for ${c}`)))})}))}function s(d){const i=new Event("vite:preloadError",{cancelable:!0});if(i.payload=d,window.dispatchEvent(i),!i.defaultPrevented)throw d}return o.then(d=>{for(const i of d||[])i.status==="rejected"&&s(i.reason);return e().catch(s)})},U=`// ============================================================================\r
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
`,X=`// ============================================================================\r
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
`,j=`// ============================================================================\r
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
`,F=`// ============================================================================\r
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
`,P={hermit:U,builder:X,raider:j,strangler:F},J=[{name:"hermit",label:"Hermit",style:"keeps to itself, casts nothing"},{name:"builder",label:"Builder",style:"grows its towns, strikes now and then"},{name:"raider",label:"Raider",style:"sends walkers to take your towns"},{name:"strangler",label:"Strangler",style:"swamps your towns, raids once ahead"}],Z="builder";function Q(t){const e=P[t];if(e===void 0)throw new RangeError(`unknown persona "${t}"`);return e}function fe(t){return t.kind==="script"?t.source:t.kind==="ai"?Q(t.persona):null}const w=["continent","archipelago","twin","lagoon"],N={continent:"Continent",archipelago:"Archipelago",twin:"Twin isles",lagoon:"Lagoon"};function $(t){return typeof t=="string"&&w.includes(t)}const T=1,C=3,E="save:";function ee(){try{return globalThis.localStorage??null}catch{return null}}class V{constructor(e=ee()){this.storage=e}save(e,n,r,o=new Date){if(!this.storage||!v(e))return!1;const s={version:T,savedAt:o.toISOString(),options:n,world:r};try{return this.storage.setItem(E+e,JSON.stringify(s)),!0}catch{return!1}}load(e){if(!this.storage||!v(e))return null;try{const n=this.storage.getItem(E+e);if(!n)return null;const r=JSON.parse(n);return(r==null?void 0:r.version)!==T||!r.world||!r.options?null:r}catch{return null}}list(){const e=[];for(let n=1;n<=C;n++){const r=this.load(n);e.push(r?{slot:n,savedAt:r.savedAt,tick:r.world.tick,options:r.options}:null)}return e}remove(e){if(!(!this.storage||!v(e)))try{this.storage.removeItem(E+e)}catch{}}}function v(t){return Number.isInteger(t)&&t>=1&&t<=C}function te(t){const e=Math.floor(t.tick/10),n=`${Math.floor(e/60)}:${String(e%60).padStart(2,"0")}`,r=$(t.options.mapKind)?`${N[t.options.mapKind]} `:"";return`${n} played · ${r}${t.options.mapSize}×${t.options.mapSize} · seed ${t.options.seed}`}const K="godScript",ne=250;class me{constructor(e,n,r,o=document.body,s={}){l(this,"root");l(this,"editor");l(this,"runButton");l(this,"stopButton");l(this,"stateLabel");l(this,"logView");l(this,"generation",0);l(this,"shownLogLines",-1);l(this,"shownLastLine","");l(this,"lastRefresh",-1/0);this.god=e,this.script=n;const d=s.storageKey===void 0?K:s.storageKey;this.root=document.createElement("div"),this.root.className="script-panel collapsed",this.root.innerHTML=`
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
            </div>`,o.appendChild(this.root);const i=a=>this.root.querySelector(`[data-id="${a}"]`);this.editor=i("editor"),this.runButton=i("run"),this.stopButton=i("stop"),this.stateLabel=i("state"),this.logView=i("log");const u=a=>{d&&oe(d,a)};this.editor.value=s.initialSource??(d?re(d):null)??r,this.editor.addEventListener("input",()=>u(this.editor.value)),this.editor.addEventListener("keydown",a=>{a.key==="Tab"&&(a.preventDefault(),this.editor.setRangeText("    ",this.editor.selectionStart,this.editor.selectionEnd,"end"),u(this.editor.value))}),this.root.querySelector(".sp-toggle").addEventListener("click",()=>{var c;this.root.classList.toggle("collapsed")===!1&&(this.lastRefresh=-1/0,(c=s.onOpen)==null||c.call(s))}),this.runButton.addEventListener("click",()=>this.run()),this.stopButton.addEventListener("click",()=>this.stop()),i("example").addEventListener("click",()=>{this.editor.value=r,u(r)}),this.showState(this.script.state)}collapse(){this.root.classList.add("collapsed")}run(){const e=++this.generation;this.showState("starting"),this.script.start(this.editor.value).then(n=>{e===this.generation&&this.showState(n)})}stop(){this.generation++,this.script.stop(),this.showState("stopped")}update(e){if(this.root.classList.contains("collapsed")||e-this.lastRefresh<ne)return;this.lastRefresh=e,this.stateLabel.dataset.state!=="starting"&&this.showState(this.script.state);const n=this.god.logs,r=n[n.length-1]??"";n.length===this.shownLogLines&&r===this.shownLastLine||(this.shownLogLines=n.length,this.shownLastLine=r,this.logView.textContent=n.slice(-60).join(`
`),this.logView.scrollTop=this.logView.scrollHeight)}showState(e){this.stateLabel.textContent=e,this.stateLabel.dataset.state=e,this.stopButton.disabled=e!=="running",this.runButton.textContent=e==="running"?"Restart":"Run"}}function re(t){try{return localStorage.getItem(t)}catch{return null}}function oe(t,e){try{localStorage.setItem(t,e)}catch{}}function ke(t){return t.playerScript!==void 0?{kind:"script",source:t.playerScript}:{kind:"human"}}const S="custom",D="rivalScript";function ye(t){return t.rivalScript!==void 0?{kind:"script",source:t.rivalScript}:{kind:"ai",persona:t.rivalPersona}}function _(){try{return globalThis.localStorage??null}catch{return null}}function Y(t,e){try{return(e==null?void 0:e.getItem(t))??null}catch{return null}}function se(t=_()){return Y(D,t)}function ie(t=_()){return Y(K,t)}function L(t,e=_()){try{e==null||e.setItem(D,t)}catch{}}const ae=[{label:"Small",size:32},{label:"Normal",size:48},{label:"Large",size:64},{label:"Huge",size:128},{label:"Giant",size:192}],A=999999;function le(){return null}const de="random";function ce(t,e){return $(t)?t:w[e%w.length]}function ue(t,e){return t.map(n=>`<option value="${n.name}"${n.name===e?" selected":""}>${n.label}: ${n.style}</option>`).join("")}function R(){return 1+Math.floor(Math.random()*A)}class he{constructor(e,n,r,o=()=>{},s=new V,d=document.body){l(this,"root");l(this,"size");l(this,"land");l(this,"seed");l(this,"persona");l(this,"rivalScript");l(this,"player");l(this,"example");this.onStart=r,this.onLoad=o,this.slots=s,this.root=document.createElement("div"),this.root.className="menu",this.root.hidden=!0,this.root.innerHTML=`
            <form class="menu-card">
                <h1>RxPop</h1>
                <p class="menu-tagline">Shape the land. Grow your people. Outlast the rival god.</p>
                <label>Island
                    <select data-id="size">
                        ${ae.map(a=>`<option value="${a.size}">${a.label} (${a.size}×${a.size})</option>`).join("")}
                    </select>
                </label>
                <label>Land
                    <select data-id="land">
                        <option value="${de}">Random (the seed picks)</option>
                        ${w.map(a=>`<option value="${a}">${N[a]}</option>`).join("")}
                    </select>
                </label>
                <label>Seed
                    <span class="menu-seed">
                        <input data-id="seed" type="number" min="1" max="${A}" step="1" required>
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
                        ${ue(e.personas,e.selected)}
                        <option value="${S}">Custom script…</option>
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
            </form>`,d.appendChild(this.root);const i=a=>this.root.querySelector(`[data-id="${a}"]`);this.size=i("size"),this.land=i("land"),this.seed=i("seed"),this.persona=i("persona"),this.rivalScript=i("rival-script"),this.player=i("player"),this.example=n,this.rivalScript.value=se()??n,this.rivalScript.addEventListener("input",()=>L(this.rivalScript.value)),i("rival-example").addEventListener("click",()=>{this.rivalScript.value=n,L(n)});const u=i("rival-script-box");this.persona.addEventListener("change",()=>{u.hidden=this.persona.value!==S}),this.size.value="48",this.seed.value=String(R()),i("reroll").addEventListener("click",()=>{this.seed.value=String(R())}),this.root.querySelector("form").addEventListener("submit",a=>{a.preventDefault(),this.onStart(this.choice())})}show(){this.renderSaves(),this.root.hidden=!1,this.root.querySelector(".menu-start").focus()}hide(){this.root.hidden=!0}setStatus(e){this.root.querySelector('[data-id="status"]').textContent=e,this.root.querySelector(".menu-start").disabled=e!==""}renderSaves(){const e=this.root.querySelector('[data-id="saves"]'),n=this.slots.list().filter(r=>r!==null);e.hidden=n.length===0,e.innerHTML=n.length?'<div class="menu-saves-title">Continue a saved game</div>':"";for(const r of n){const o=document.createElement("button");o.type="button",o.className="menu-load",o.innerHTML=`<b>Slot ${r.slot}</b><span>${te(r)}</span>`,o.title="Scripts restart when a game is loaded",o.addEventListener("click",()=>this.onLoad(r.slot)),e.appendChild(o)}}choice(){const e=Math.round(Number(this.seed.value)),n=Number.isFinite(e)&&e>=1?Math.min(e,A):R(),r=this.persona.value===S;return{mapSize:le()??Number(this.size.value),mapKind:ce(this.land.value,n),seed:n,rivalPersona:this.persona.value,...r?{rivalScript:this.rivalScript.value}:{},...this.player.value==="script"?{playerScript:ie()??this.example}:{}}}}const I=document.getElementById("app"),pe=q(()=>import("./game-4NcylZql.js"),__vite__mapDeps([0,1]),import.meta.url),x=new V;let h=null,k=null;const b=new he({personas:J,selected:Z},P.builder,t=>void z({...t,onPlayAgain:M}),t=>{const e=x.load(t);e&&z({...e.options,snapshot:e.world,onPlayAgain:M})},x);async function z(t){b.setStatus("Loading…");let e;try{e=await pe}catch(o){console.error(o),b.setStatus("The game could not be loaded. Check your connection and reload the page.");return}const{Game:n,createRenderer:r}=e;b.setStatus(""),b.hide(),h==null||h.dispose(),k??(k=r(I)),h=new n(k,I,t),h.start()}function M(){h==null||h.dispose(),h=null,k==null||k.clear(),b.show()}b.show();export{N as M,P,V as S,C as a,me as b,fe as c,te as d,ke as p,ye as r};
