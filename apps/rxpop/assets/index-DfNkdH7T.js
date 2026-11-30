const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./game-B_DivSp1.js","./three-bCKID5YF.js"])))=>i.map(i=>d[i]);
var Y=Object.defineProperty;var D=(t,e,n)=>e in t?Y(t,e,{enumerable:!0,configurable:!0,writable:!0,value:n}):t[e]=n;var l=(t,e,n)=>D(t,typeof e!="symbol"?e+"":e,n);(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))o(s);new MutationObserver(s=>{for(const i of s)if(i.type==="childList")for(const d of i.addedNodes)d.tagName==="LINK"&&d.rel==="modulepreload"&&o(d)}).observe(document,{childList:!0,subtree:!0});function n(s){const i={};return s.integrity&&(i.integrity=s.integrity),s.referrerPolicy&&(i.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?i.credentials="include":s.crossOrigin==="anonymous"?i.credentials="omit":i.credentials="same-origin",i}function o(s){if(s.ep)return;s.ep=!0;const i=n(s);fetch(s.href,i)}})();const W="modulepreload",G=function(t,e){return new URL(t,e).href},_={},H=function(e,n,o){let s=Promise.resolve();if(n&&n.length>0){let d=function(c){return Promise.all(c.map(g=>Promise.resolve(g).then(f=>({status:"fulfilled",value:f}),f=>({status:"rejected",reason:f}))))};const r=document.getElementsByTagName("link"),u=document.querySelector("meta[property=csp-nonce]"),a=(u==null?void 0:u.nonce)||(u==null?void 0:u.getAttribute("nonce"));s=d(n.map(c=>{if(c=G(c,o),c in _)return;_[c]=!0;const g=c.endsWith(".css"),f=g?'[rel="stylesheet"]':"";if(!!o)for(let m=r.length-1;m>=0;m--){const y=r[m];if(y.href===c&&(!g||y.rel==="stylesheet"))return}else if(document.querySelector(`link[href="${c}"]${f}`))return;const p=document.createElement("link");if(p.rel=g?"stylesheet":W,g||(p.as="script"),p.crossOrigin="",p.href=c,a&&p.setAttribute("nonce",a),document.head.appendChild(p),g)return new Promise((m,y)=>{p.addEventListener("load",m),p.addEventListener("error",()=>y(new Error(`Unable to preload CSS for ${c}`)))})}))}function i(d){const r=new Event("vite:preloadError",{cancelable:!0});if(r.payload=d,window.dispatchEvent(r),!r.defaultPrevented)throw d}return s.then(d=>{for(const r of d||[])r.status==="rejected"&&i(r.reason);return e().catch(i)})},K=`// ============================================================================
// Hermit: a quiet god that keeps to itself.
//
// It tends its land slowly and makes small edits, and it keeps a large mana
// reserve it never touches. It casts no powers at all, and it tells its people
// to stay home: they wait a long time before raiding, and only raid close by.
//
// Like every rival, it is a god script with the same API you can use:
//   god - your tribe's god: events, views of the world, and actions
//   rx  - the RxJS library (this one doesn't need it)
// ============================================================================

// --- Persona: tweak these to change how this god plays ----------------------
const THINK_EVERY = 30;   // ticks between decisions (10 ticks = 1 second)
const MANA_RESERVE = 30;  // mana always kept in hand, never spent
const MAX_COST = 3;       // most mana spent on a single edit
const SETTLE_WEIGHT = 0.6; // how much it values flattening land for walkers vs growing a building
const LOOK_AT = 2;        // buildings and walkers considered per decision
const RAID_AFTER = 300;   // ticks a homeless walker looks for a home before raiding
const RAID_RANGE = 4;     // tiles raiders look for enemy buildings

// Pick up to \`n\` items at random, with the game's seeded generator.
function sample(items, n) {
    const pool = items.slice();
    const picked = [];
    while (picked.length < n && pool.length > 0) {
        const i = Math.floor(god.random() * pool.length);
        picked.push(pool[i]);
        pool[i] = pool[pool.length - 1];
        pool.pop();
    }
    return picked;
}

// The best edit we can afford: more room to grow and a lower cost are better.
function bestEdit(budget) {
    let best = null;
    const consider = (edit, value) => {
        const score = value / edit.cost;
        if (!best || score > best.score) best = { ...edit, score };
    };
    for (const building of sample(god.myBuildings(), LOOK_AT)) {
        for (const edit of god.levellingCandidates(building, budget)) consider(edit, edit.room);
    }
    for (const walker of sample(god.myWalkers(), LOOK_AT)) {
        for (const edit of god.settlingCandidates(walker, budget)) consider(edit, SETTLE_WEIGHT);
    }
    return best;
}

// A timid people: set once, on the first tick we play.
god.once('tick', () => god.setPolicy({ raidAfter: RAID_AFTER, raidRange: RAID_RANGE }));

// Every THINK_EVERY ticks, make the best small edit we can afford.
god.on('tick', ({ tick }) => {
    if ((tick + god.tribe) % THINK_EVERY !== 0) return;
    const budget = Math.min(god.mana - MANA_RESERVE, MAX_COST);
    if (budget < 1) return;
    const edit = bestEdit(budget);
    if (!edit) return;
    if (edit.action === 'raise') god.raise(edit.x, edit.y);
    else god.lower(edit.x, edit.y);
});
`,B=`// ============================================================================\r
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
`,q=`// ============================================================================
// Raider: a builder that sends its people to take your towns.
//
// It grows its settlements the way the builder does (see builder.js), only a
// little faster, and it fights. It tells its people to raid sooner and
// further, sends its strongest homeless walkers against enemy buildings they
// can beat (god.order), rallies to its buildings under attack, and strikes
// at the enemy more often.
//
// It runs with two names in scope:
//   god - your tribe's god: events, views of the world, and actions
//   rx  - the RxJS library (optional; plain god.on(...) callbacks work too)
// ============================================================================

// --- Persona: tweak these to change how this god plays ----------------------
const THINK_EVERY = 6;    // ticks between decisions (10 ticks = 1 second)
const MANA_RESERVE = 10;  // mana always kept in hand, never spent
const MAX_COST = 8;       // most mana spent on a single edit
const GROW_WEIGHT = 1;    // how much it values growing its buildings...
const SETTLE_WEIGHT = 0.6; // ...versus flattening land so walkers can settle
const LOOK_AT = 5;        // buildings and walkers considered per decision
const POWER_USE = 0.4;    // 0 = never casts powers, 1 = casts whenever it can
const AGGRESSION = 0.4;   // 0 = only defends, 1 = strikes at every chance
const STRIKE_EVERY = 40;  // ticks between thinking about a strike
const RALLY_COOLDOWN = 60; // ticks between rallies to buildings under attack
const RAID_AFTER = 40;    // ticks a homeless walker looks for a home before raiding
const RAID_RANGE = 14;    // tiles raiders look for enemy buildings by themselves
const ORDER_EVERY = 20;   // ticks between sending a walker to attack
const ORDER_RANGE = 28;   // furthest enemy building it sends a walker to, in tiles
const MIN_HOMELESS = 20;  // leave walkers that just left home time to settle
const ORDER_ABOVE = 200;  // only sends walkers to attack with this much mana: earthquakes come first

const COSTS = { beacon: 20, earthquake: 120, order: 5 };

const { fromEvent, filter, map } = rx;

// Pick up to \`n\` items at random. god.random() is the game's seeded random
// generator: use it instead of Math.random so games replay exactly.
function sample(items, n) {
    const pool = items.slice();
    const picked = [];
    while (picked.length < n && pool.length > 0) {
        const i = Math.floor(god.random() * pool.length);
        picked.push(pool[i]);
        pool[i] = pool[pool.length - 1];
        pool.pop();
    }
    return picked;
}

// The best edit we can afford: score = benefit × weight / cost.
// A building with more room to grow is worth more; cheaper edits are better.
function bestEdit(budget) {
    let best = null;
    const consider = (edit, value) => {
        const score = value / edit.cost;
        if (!best || score > best.score) best = { ...edit, score };
    };
    for (const building of sample(god.myBuildings(), LOOK_AT)) {
        for (const edit of god.levellingCandidates(building, budget)) {
            consider(edit, GROW_WEIGHT * edit.room);
        }
    }
    for (const walker of sample(god.myWalkers(), LOOK_AT)) {
        for (const edit of god.settlingCandidates(walker, budget)) {
            consider(edit, SETTLE_WEIGHT);
        }
    }
    return best;
}

// Every THINK_EVERY ticks (offset by tribe so several gods don't all think
// on the same tick): work out the budget, choose an edit, make it.
// Time is counted in ticks, never milliseconds, so the game stays deterministic.
fromEvent(god, 'tick')
    .pipe(
        filter(({ tick }) => (tick + god.tribe) % THINK_EVERY === 0),
        map(() => Math.min(god.mana - MANA_RESERVE, MAX_COST)),
        filter((budget) => budget >= 1),
        map((budget) => bestEdit(budget)),
        filter((edit) => edit !== null),
    )
    .subscribe((edit) => {
        if (edit.action === 'raise') god.raise(edit.x, edit.y);
        else god.lower(edit.x, edit.y);
    });

// --- Divine powers ------------------------------------------------------------

// Can we cast this and still keep our reserve?
const canAfford = (power) => god.mana - COSTS[power] >= MANA_RESERVE;

// Distance in tiles (diagonals count as one step).
const tiles = (a, b) => Math.max(Math.abs(a.tx - b.tx), Math.abs(a.ty - b.ty));

// Defend: when one of our buildings is attacked, plant the beacon there so our
// people gather to fight back.
let lastRally = -Infinity;
fromEvent(god, 'buildingAttacked')
    .pipe(
        filter(() => POWER_USE > 0 && god.tick - lastRally >= RALLY_COOLDOWN),
        filter(() => canAfford('beacon')),
    )
    .subscribe(({ tx, ty }) => {
        if (god.cast('beacon', tx, ty).ok) {
            lastRally = god.tick;
            god.log(\`rallying to our building at (\${tx}, \${ty})\`);
        }
    });

// The enemy's most valuable building: highest level, then most people.
function enemyPrize() {
    let prize = null;
    for (const b of god.enemyBuildings()) {
        if (!prize || b.level > prize.level || (b.level === prize.level && b.population > prize.population)) prize = b;
    }
    return prize;
}

// Strike: every STRIKE_EVERY ticks, with a chance set by the persona, go after
// the enemy's prize. An earthquake if we can afford one; otherwise move our
// beacon to our building nearest to it, so our people mass at the front.
fromEvent(god, 'tick')
    .pipe(
        filter(({ tick }) => (tick + god.tribe) % STRIKE_EVERY === 0),
        filter(() => god.random() < POWER_USE * AGGRESSION),
        map(() => enemyPrize()),
        filter((prize) => prize !== null),
    )
    .subscribe((prize) => {
        if (canAfford('earthquake')) {
            god.cast('earthquake', prize.tx, prize.ty);
            god.log(\`earthquake on the enemy at (\${prize.tx}, \${prize.ty})\`);
            return;
        }
        const mine = god.myBuildings();
        if (mine.length === 0 || !canAfford('beacon')) return;
        const front = mine.reduce((best, b) => (tiles(b, prize) < tiles(best, prize) ? b : best));
        if (god.cast('beacon', front.tx, front.ty).ok) {
            god.log(\`massing at (\${front.tx}, \${front.ty}) to face the enemy\`);
        }
    });

// --- War ----------------------------------------------------------------------

// Raid-happy people: set once, on the first tick we play.
god.once('tick', () => god.setPolicy({ raidAfter: RAID_AFTER, raidRange: RAID_RANGE }));

// Attack: every ORDER_EVERY ticks, send one strong homeless walker against the
// nearest enemy building it can beat (more strength than the building has people).
fromEvent(god, 'tick')
    .pipe(
        filter(({ tick }) => (tick + god.tribe) % ORDER_EVERY === 0),
        filter(() => god.mana >= ORDER_ABOVE),
    )
    .subscribe(() => {
        const targets = god.enemyBuildings();
        if (targets.length === 0) return;
        const free = god.myWalkers()
            .filter((w) => !w.ordered && w.homelessTicks >= MIN_HOMELESS)
            .sort((a, b) => b.strength - a.strength);
        for (const walker of free) {
            const here = { tx: walker.tileX, ty: walker.tileY };
            const beatable = targets.filter((b) => b.population < walker.strength && tiles(b, here) <= ORDER_RANGE);
            if (beatable.length === 0) continue;
            const target = beatable.reduce((best, b) => (tiles(b, here) < tiles(best, here) ? b : best));
            if (god.order(walker, target.tx, target.ty).ok) {
                god.log(\`walker \${walker.id} (\${walker.strength}) marches on (\${target.tx}, \${target.ty})\`);
            }
            return; // one order per decision
        }
    });
`,U=`// ============================================================================
// Strangler: a fast god that chokes your towns and strikes once it is ahead.
//
// Everything the raider does (see raider.js), thinking faster and looking
// at more of its land. It also reads the war: while it is behind its people
// behave as usual, and once it outnumbers you it sends them raiding far. Its
// strikes are harsher too: an earthquake on your best building when it can
// afford one, otherwise a swamp around it to choke its growth.
//
// It runs with two names in scope:
//   god - your tribe's god: events, views of the world, and actions
//   rx  - the RxJS library (optional; plain god.on(...) callbacks work too)
// ============================================================================

// --- Persona: tweak these to change how this god plays ----------------------
const THINK_EVERY = 5;    // ticks between decisions (10 ticks = 1 second)
const MANA_RESERVE = 10;  // mana always kept in hand, never spent
const MAX_COST = 8;       // most mana spent on a single edit
const GROW_WEIGHT = 1;    // how much it values growing its buildings...
const SETTLE_WEIGHT = 0.6; // ...versus flattening land so walkers can settle
const LOOK_AT = 6;        // buildings and walkers considered per decision
const POWER_USE = 0.4;    // 0 = never casts powers, 1 = casts whenever it can
const AGGRESSION = 0.4;   // 0 = only defends, 1 = strikes at every chance
const STRIKE_EVERY = 40;  // ticks between thinking about a strike
const RALLY_COOLDOWN = 50; // ticks between rallies to buildings under attack
const ORDER_EVERY = 10;   // ticks between sending a walker to attack
const ORDER_RANGE = 32;   // furthest enemy building it sends a walker to, in tiles
const MIN_HOMELESS = 15;  // leave walkers that just left home time to settle
const ORDER_ABOVE = 200;  // only sends walkers to attack with this much mana: earthquakes come first
const POLICY_EVERY = 50;  // ticks between rethinking how its people behave
const AHEAD_BY = 1.3;     // it attacks once its people outnumber the enemy's this many times
const HOLD_BACK = { raidAfter: 50, raidRange: 12 }; // policy while it is behind (the usual one)
const ALL_OUT = { raidAfter: 30, raidRange: 18 };   // policy once it is ahead

const COSTS = { beacon: 20, earthquake: 120, swamp: 80, order: 5 };

// A god may act at most 3 times a tick. Edits and orders fall on the same
// ticks, so strikes (up to two casts) and policy changes are shifted onto
// other ticks. With a rally on top, no tick asks for more than 3.
const STRIKE_PHASE = 3;
const POLICY_PHASE = 4;

const { fromEvent, filter, map } = rx;

// Pick up to \`n\` items at random. god.random() is the game's seeded random
// generator: use it instead of Math.random so games replay exactly.
function sample(items, n) {
    const pool = items.slice();
    const picked = [];
    while (picked.length < n && pool.length > 0) {
        const i = Math.floor(god.random() * pool.length);
        picked.push(pool[i]);
        pool[i] = pool[pool.length - 1];
        pool.pop();
    }
    return picked;
}

// The best edit we can afford: score = benefit × weight / cost.
// A building with more room to grow is worth more; cheaper edits are better.
function bestEdit(budget) {
    let best = null;
    const consider = (edit, value) => {
        const score = value / edit.cost;
        if (!best || score > best.score) best = { ...edit, score };
    };
    for (const building of sample(god.myBuildings(), LOOK_AT)) {
        for (const edit of god.levellingCandidates(building, budget)) {
            consider(edit, GROW_WEIGHT * edit.room);
        }
    }
    for (const walker of sample(god.myWalkers(), LOOK_AT)) {
        for (const edit of god.settlingCandidates(walker, budget)) {
            consider(edit, SETTLE_WEIGHT);
        }
    }
    return best;
}

// Every THINK_EVERY ticks (offset by tribe so several gods don't all think
// on the same tick): work out the budget, choose an edit, make it.
// Time is counted in ticks, never milliseconds, so the game stays deterministic.
fromEvent(god, 'tick')
    .pipe(
        filter(({ tick }) => (tick + god.tribe) % THINK_EVERY === 0),
        map(() => Math.min(god.mana - MANA_RESERVE, MAX_COST)),
        filter((budget) => budget >= 1),
        map((budget) => bestEdit(budget)),
        filter((edit) => edit !== null),
    )
    .subscribe((edit) => {
        if (edit.action === 'raise') god.raise(edit.x, edit.y);
        else god.lower(edit.x, edit.y);
    });

// --- Divine powers ------------------------------------------------------------

// Can we cast this and still keep our reserve?
const canAfford = (power) => god.mana - COSTS[power] >= MANA_RESERVE;

// Distance in tiles (diagonals count as one step).
const tiles = (a, b) => Math.max(Math.abs(a.tx - b.tx), Math.abs(a.ty - b.ty));

// Defend: when one of our buildings is attacked, plant the beacon there so our
// people gather to fight back.
let lastRally = -Infinity;
fromEvent(god, 'buildingAttacked')
    .pipe(
        filter(() => POWER_USE > 0 && god.tick - lastRally >= RALLY_COOLDOWN),
        filter(() => canAfford('beacon')),
    )
    .subscribe(({ tx, ty }) => {
        if (god.cast('beacon', tx, ty).ok) {
            lastRally = god.tick;
            god.log(\`rallying to our building at (\${tx}, \${ty})\`);
        }
    });

// The enemy's most valuable building: highest level, then most people.
function enemyPrize() {
    let prize = null;
    for (const b of god.enemyBuildings()) {
        if (!prize || b.level > prize.level || (b.level === prize.level && b.population > prize.population)) prize = b;
    }
    return prize;
}

// A swamp spares a building's own land (its claim), so aim just past the
// claim's edge, on the far side from us, so our own walkers don't march into it.
const CLAIM = { 1: 0, 2: 1, 3: 1, 4: 2 }; // claim radius by building level
function swampSpot(prize, mine) {
    const step = CLAIM[prize.level] + 2;
    if (mine.length === 0) return { tx: prize.tx + step, ty: prize.ty };
    const near = mine.reduce((best, b) => (tiles(b, prize) < tiles(best, prize) ? b : best));
    const dx = Math.sign(prize.tx - near.tx);
    const dy = Math.sign(prize.ty - near.ty);
    return { tx: prize.tx + dx * step, ty: prize.ty + dy * step };
}

// Strike: every STRIKE_EVERY ticks, with a chance set by the persona, go after
// the enemy's prize. An earthquake if we can afford one; otherwise a swamp
// around it (it spares the building's own land, but nothing more can grow
// there, and walkers that step in drown); otherwise move our beacon to our
// building nearest to it, so our people mass at the front.
fromEvent(god, 'tick')
    .pipe(
        filter(({ tick }) => (tick + god.tribe + STRIKE_PHASE) % STRIKE_EVERY === 0),
        filter(() => god.random() < POWER_USE * AGGRESSION),
        map(() => enemyPrize()),
        filter((prize) => prize !== null),
    )
    .subscribe((prize) => {
        if (canAfford('earthquake')) {
            god.cast('earthquake', prize.tx, prize.ty);
            god.log(\`earthquake on the enemy at (\${prize.tx}, \${prize.ty})\`);
            return;
        }
        const mine = god.myBuildings();
        if (canAfford('swamp')) {
            const spot = swampSpot(prize, mine);
            if (god.cast('swamp', spot.tx, spot.ty).ok) {
                god.log(\`swamp around the enemy at (\${prize.tx}, \${prize.ty})\`);
                return;
            }
        }
        if (mine.length === 0 || !canAfford('beacon')) return;
        const front = mine.reduce((best, b) => (tiles(b, prize) < tiles(best, prize) ? b : best));
        if (god.cast('beacon', front.tx, front.ty).ok) {
            god.log(\`massing at (\${front.tx}, \${front.ty}) to face the enemy\`);
        }
    });

// --- War ----------------------------------------------------------------------

// People in our buildings and walking about. We only see the enemy's buildings,
// so the enemy is counted by the people in them.
const ourPeople = () => god.myBuildings().reduce((n, b) => n + b.population, 0) + god.myWalkers().length;
const theirPeople = () => god.enemyBuildings().reduce((n, b) => n + b.population, 0);

// Read the war: hold back while behind, go all out once ahead. It decides from
// what it sees now, so it carries on the same after a saved game is loaded.
fromEvent(god, 'tick')
    .pipe(filter(({ tick }) => (tick + god.tribe + POLICY_PHASE) % POLICY_EVERY === 0))
    .subscribe(() => {
        const ahead = ourPeople() >= theirPeople() * AHEAD_BY;
        const want = ahead ? ALL_OUT : HOLD_BACK;
        const now = god.policy;
        if (now.raidAfter === want.raidAfter && now.raidRange === want.raidRange) return;
        if (god.setPolicy(want).ok) god.log(ahead ? 'we outnumber them: all out' : 'we are behind: holding back');
    });

// Attack: every ORDER_EVERY ticks, send one strong homeless walker against the
// nearest enemy building it can beat (more strength than the building has people).
fromEvent(god, 'tick')
    .pipe(
        filter(({ tick }) => (tick + god.tribe) % ORDER_EVERY === 0),
        filter(() => god.mana >= ORDER_ABOVE),
    )
    .subscribe(() => {
        const targets = god.enemyBuildings();
        if (targets.length === 0) return;
        const free = god.myWalkers()
            .filter((w) => !w.ordered && w.homelessTicks >= MIN_HOMELESS)
            .sort((a, b) => b.strength - a.strength);
        for (const walker of free) {
            const here = { tx: walker.tileX, ty: walker.tileY };
            const beatable = targets.filter((b) => b.population < walker.strength && tiles(b, here) <= ORDER_RANGE);
            if (beatable.length === 0) continue;
            const target = beatable.reduce((best, b) => (tiles(b, here) < tiles(best, here) ? b : best));
            if (god.order(walker, target.tx, target.ty).ok) {
                god.log(\`walker \${walker.id} (\${walker.strength}) marches on (\${target.tx}, \${target.ty})\`);
            }
            return; // one order per decision
        }
    });
`,P={hermit:K,builder:B,raider:q,strangler:U},X=[{name:"hermit",label:"Hermit",style:"keeps to itself, casts nothing"},{name:"builder",label:"Builder",style:"grows its towns, strikes now and then"},{name:"raider",label:"Raider",style:"sends walkers to take your towns"},{name:"strangler",label:"Strangler",style:"swamps your towns, raids once ahead"}],j="builder";function F(t){const e=P[t];if(e===void 0)throw new RangeError(`unknown persona "${t}"`);return e}function ce(t){return t.kind==="script"?t.source:t.kind==="ai"?F(t.persona):null}const O=1,M=3,E="save:";function J(){try{return globalThis.localStorage??null}catch{return null}}class N{constructor(e=J()){this.storage=e}save(e,n,o,s=new Date){if(!this.storage||!w(e))return!1;const i={version:O,savedAt:s.toISOString(),options:n,world:o};try{return this.storage.setItem(E+e,JSON.stringify(i)),!0}catch{return!1}}load(e){if(!this.storage||!w(e))return null;try{const n=this.storage.getItem(E+e);if(!n)return null;const o=JSON.parse(n);return(o==null?void 0:o.version)!==O||!o.world||!o.options?null:o}catch{return null}}list(){const e=[];for(let n=1;n<=M;n++){const o=this.load(n);e.push(o?{slot:n,savedAt:o.savedAt,tick:o.world.tick,options:o.options}:null)}return e}remove(e){if(!(!this.storage||!w(e)))try{this.storage.removeItem(E+e)}catch{}}}function w(t){return Number.isInteger(t)&&t>=1&&t<=M}function Z(t){const e=Math.floor(t.tick/10);return`${`${Math.floor(e/60)}:${String(e%60).padStart(2,"0")}`} played · ${t.options.mapSize}×${t.options.mapSize} · seed ${t.options.seed}`}const C="godScript",Q=250;class ue{constructor(e,n,o,s=document.body,i={}){l(this,"root");l(this,"editor");l(this,"runButton");l(this,"stopButton");l(this,"stateLabel");l(this,"logView");l(this,"generation",0);l(this,"shownLogLines",-1);l(this,"shownLastLine","");l(this,"lastRefresh",-1/0);this.god=e,this.script=n;const d=i.storageKey===void 0?C:i.storageKey;this.root=document.createElement("div"),this.root.className="script-panel collapsed",this.root.innerHTML=`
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
            </div>`,s.appendChild(this.root);const r=a=>this.root.querySelector(`[data-id="${a}"]`);this.editor=r("editor"),this.runButton=r("run"),this.stopButton=r("stop"),this.stateLabel=r("state"),this.logView=r("log");const u=a=>{d&&te(d,a)};this.editor.value=i.initialSource??(d?ee(d):null)??o,this.editor.addEventListener("input",()=>u(this.editor.value)),this.editor.addEventListener("keydown",a=>{a.key==="Tab"&&(a.preventDefault(),this.editor.setRangeText("    ",this.editor.selectionStart,this.editor.selectionEnd,"end"),u(this.editor.value))}),this.root.querySelector(".sp-toggle").addEventListener("click",()=>{var c;this.root.classList.toggle("collapsed")===!1&&(this.lastRefresh=-1/0,(c=i.onOpen)==null||c.call(i))}),this.runButton.addEventListener("click",()=>this.run()),this.stopButton.addEventListener("click",()=>this.stop()),r("example").addEventListener("click",()=>{this.editor.value=o,u(o)}),this.showState(this.script.state)}collapse(){this.root.classList.add("collapsed")}run(){const e=++this.generation;this.showState("starting"),this.script.start(this.editor.value).then(n=>{e===this.generation&&this.showState(n)})}stop(){this.generation++,this.script.stop(),this.showState("stopped")}update(e){if(this.root.classList.contains("collapsed")||e-this.lastRefresh<Q)return;this.lastRefresh=e,this.stateLabel.dataset.state!=="starting"&&this.showState(this.script.state);const n=this.god.logs,o=n[n.length-1]??"";n.length===this.shownLogLines&&o===this.shownLastLine||(this.shownLogLines=n.length,this.shownLastLine=o,this.logView.textContent=n.slice(-60).join(`
`),this.logView.scrollTop=this.logView.scrollHeight)}showState(e){this.stateLabel.textContent=e,this.stateLabel.dataset.state=e,this.stopButton.disabled=e!=="running",this.runButton.textContent=e==="running"?"Restart":"Run"}}function ee(t){try{return localStorage.getItem(t)}catch{return null}}function te(t,e){try{localStorage.setItem(t,e)}catch{}}function he(t){return t.playerScript!==void 0?{kind:"script",source:t.playerScript}:{kind:"human"}}const v="custom",$="rivalScript";function pe(t){return t.rivalScript!==void 0?{kind:"script",source:t.rivalScript}:{kind:"ai",persona:t.rivalPersona}}function A(){try{return globalThis.localStorage??null}catch{return null}}function V(t,e){try{return(e==null?void 0:e.getItem(t))??null}catch{return null}}function ne(t=A()){return V($,t)}function oe(t=A()){return V(C,t)}function T(t,e=A()){try{e==null||e.setItem($,t)}catch{}}const se=[{label:"Small",size:32},{label:"Normal",size:48},{label:"Large",size:64}],R=999999;function ie(t,e){return t.map(n=>`<option value="${n.name}"${n.name===e?" selected":""}>${n.label}: ${n.style}</option>`).join("")}function S(){return 1+Math.floor(Math.random()*R)}class re{constructor(e,n,o,s=()=>{},i=new N,d=document.body){l(this,"root");l(this,"size");l(this,"seed");l(this,"persona");l(this,"rivalScript");l(this,"player");l(this,"example");this.onStart=o,this.onLoad=s,this.slots=i,this.root=document.createElement("div"),this.root.className="menu",this.root.hidden=!0,this.root.innerHTML=`
            <form class="menu-card">
                <h1>RxPop</h1>
                <p class="menu-tagline">Shape the land. Grow your people. Outlast the rival god.</p>
                <label>Island
                    <select data-id="size">
                        ${se.map(a=>`<option value="${a.size}">${a.label} (${a.size}×${a.size})</option>`).join("")}
                    </select>
                </label>
                <label>Seed
                    <span class="menu-seed">
                        <input data-id="seed" type="number" min="1" max="${R}" step="1" required>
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
                        ${ie(e.personas,e.selected)}
                        <option value="${v}">Custom script…</option>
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
            </form>`,d.appendChild(this.root);const r=a=>this.root.querySelector(`[data-id="${a}"]`);this.size=r("size"),this.seed=r("seed"),this.persona=r("persona"),this.rivalScript=r("rival-script"),this.player=r("player"),this.example=n,this.rivalScript.value=ne()??n,this.rivalScript.addEventListener("input",()=>T(this.rivalScript.value)),r("rival-example").addEventListener("click",()=>{this.rivalScript.value=n,T(n)});const u=r("rival-script-box");this.persona.addEventListener("change",()=>{u.hidden=this.persona.value!==v}),this.size.value="48",this.seed.value=String(S()),r("reroll").addEventListener("click",()=>{this.seed.value=String(S())}),this.root.querySelector("form").addEventListener("submit",a=>{a.preventDefault(),this.onStart(this.choice())})}show(){this.renderSaves(),this.root.hidden=!1,this.root.querySelector(".menu-start").focus()}hide(){this.root.hidden=!0}setStatus(e){this.root.querySelector('[data-id="status"]').textContent=e,this.root.querySelector(".menu-start").disabled=e!==""}renderSaves(){const e=this.root.querySelector('[data-id="saves"]'),n=this.slots.list().filter(o=>o!==null);e.hidden=n.length===0,e.innerHTML=n.length?'<div class="menu-saves-title">Continue a saved game</div>':"";for(const o of n){const s=document.createElement("button");s.type="button",s.className="menu-load",s.innerHTML=`<b>Slot ${o.slot}</b><span>${Z(o)}</span>`,s.title="Scripts restart when a game is loaded",s.addEventListener("click",()=>this.onLoad(o.slot)),e.appendChild(s)}}choice(){const e=Math.round(Number(this.seed.value)),n=this.persona.value===v;return{mapSize:Number(this.size.value),seed:Number.isFinite(e)&&e>=1?Math.min(e,R):S(),rivalPersona:this.persona.value,...n?{rivalScript:this.rivalScript.value}:{},...this.player.value==="script"?{playerScript:oe()??this.example}:{}}}}const L=document.getElementById("app"),ae=H(()=>import("./game-B_DivSp1.js"),__vite__mapDeps([0,1]),import.meta.url),I=new N;let h=null,k=null;const b=new re({personas:X,selected:j},P.builder,t=>void x({...t,onPlayAgain:z}),t=>{const e=I.load(t);e&&x({...e.options,snapshot:e.world,onPlayAgain:z})},I);async function x(t){b.setStatus("Loading…");let e;try{e=await ae}catch(s){console.error(s),b.setStatus("The game could not be loaded. Check your connection and reload the page.");return}const{Game:n,createRenderer:o}=e;b.setStatus(""),b.hide(),h==null||h.dispose(),k??(k=o(L)),h=new n(k,L,t),h.start()}function z(){h==null||h.dispose(),h=null,k==null||k.clear(),b.show()}b.show();export{P,N as S,M as a,ue as b,ce as c,Z as d,he as p,pe as r};
