(() => {
    /* ============================================================================
     * PLANNER — trained people on no vehicle, against the vehicles that are short.
     * Plain data in, plain data out. E is the engine of Automatisch uitbreiden 2.0:
     * its tables know what fits where, what it costs and who may drive it.
     * tools/idle-specialists.test.js runs this in Node.
     * ========================================================================== */
    const norm = (s) => String(s).toLowerCase().replace(/\s+[-–]\s+/g, ' ').replace(/\s+/g, ' ').trim();
    // Never bought here: MICU (only brings more unpaid transports) and helicopters.
    const NOT_BOUGHT = new Set([103, 23, 28, 80, 85]);
    // Smallest crew that gets it out. Horse trucks take all four riders: missions count horses.
    const crewNeed = (E, vt) => (vt === 73 ? 4 : E.VT[vt][2]);
    // Only types where the whole crew has one training; mixed crews are left to the player.
    const trainingKey = (E, vt, eduKeys = {}) => {
        const v = E.VT[vt];
        return v && v[4] && v[5] === 'all' && v[2] > 0 ? eduKeys[norm(v[4])] || E.EDU[norm(v[4])] || null : null;
    };

    // The people list of one building: only those with a training who are free.
    function scanFree(html) {
        const out = [];
        for (const m of String(html).matchAll(/<input\b[^>]*\bschooling_checkbox\b[^>]*>/g)) {
            const pid = (m[0].match(/\bvalue=["'](\d+)["']/) || [])[1];
            const keys = [...m[0].matchAll(/([\w-]+)=["']true["']/g)].map((x) => x[1]);
            if (!pid || !keys.length || /\sdisabled\b/.test(m[0])) continue;
            // The last cell says which vehicle someone is on.
            const end = html.indexOf('</tr>', m.index);
            const last = html.slice(m.index, end < 0 ? undefined : end).split(/<td\b/i).pop();
            if (`<td${last}`.replace(/<[^>]*>/g, '').trim()) continue;
            out.push([pid, keys]);
        }
        return out;
    }

    function makePlan({ E, buildings, vehicles, people, wishes = [], reserved = new Set(), taken = new Set(), eduKeys = {}, maxPerType = 25, maxPlace = 0, maxUpgrade = 0, queued = [], refused = () => false }) {
        const carsAt = new Map();
        for (const v of vehicles) { if (!carsAt.has(v.building_id)) carsAt.set(v.building_id, []); carsAt.get(v.building_id).push(v.vehicle_type); }
        const sites = buildings.filter((b) => b.enabled !== false).map((b) => E.site(b, carsAt.get(b.id) || []));
        const byId = new Map(sites.map((s) => [s.id, s]));
        const free = new Map();
        for (const [id, list] of Object.entries(people)) {
            const left = list.filter(([pid]) => !reserved.has(pid)).map(([pid, keys]) => ({ pid, keys }));
            if (left.length && byId.has(Number(id)) && !taken.has(Number(id))) free.set(Number(id), left);
        }
        const countAt = (id, key) => (free.get(id) || []).filter((p) => p.keys.includes(key)).length;
        // People with the fewest other trainings go first, so the versatile ones stay free.
        function take(id, key, n) {
            const pick = (free.get(id) || []).filter((p) => p.keys.includes(key)).sort((a, b) => a.keys.length - b.keys.length).slice(0, n);
            if (pick.length < n) return null;
            free.set(id, free.get(id).filter((p) => !pick.includes(p)));
            return pick.map((p) => p.pid);
        }

        // First the vehicles that are already there without enough crew: that is free.
        const crew = [];
        for (const v of vehicles) {
            const key = trainingKey(E, v.vehicle_type, eduKeys);
            if (!key || !byId.has(v.building_id)) continue;
            const n = crewNeed(E, v.vehicle_type) - (Number(v.assigned_personnel_count) || 0);
            const pids = n > 0 ? take(v.building_id, key, n) : null;
            if (pids) crew.push({ car: String(v.id), b: v.building_id, name: byId.get(v.building_id).name, vt: v.vehicle_type, key, pids, cost: 0 });
        }

        // Then new ones, for what missions wait for. Every pick makes the next of its kind
        // worth less, and goes where the nearest one is farthest away (even spread).
        const gapTo = (pos, supply) => supply.reduce((d, p) => Math.min(d, E.km(pos, p)), 200);
        const list = wishes.map((w) => {
            const vts = w.vts.filter((vt) => !NOT_BOUGHT.has(vt) && trainingKey(E, vt, eduKeys));
            const supply = sites.filter((s) => s.cars.some((vt) => w.vts.includes(vt))).map((s) => s.pos);
            const near = new Map();
            for (const s of sites) if (free.has(s.id) && vts.some((vt) => E.VT[vt][3].includes(s.type))) near.set(s, gapTo(s.pos, supply));
            return { w, vts, near, k: 0, room: Math.min(maxPerType, Math.max(1, Math.ceil(w.perDay / 8))) };
        }).filter((x) => x.vts.length);
        const worth = (x) => x.w.credits / (1 + x.k);
        const buy = [], places = [], waiting = [];
        function step(s, vt) {
            const no = (d) => refused(s.id, Array.isArray(d) ? d[0] : d), go = E.route(s, vt, no);
            // A small station at its last level: made a full one, it has levels again.
            if (go.act !== 'full' || !s.small || s.spec.lv[s.level] != null || no('upgrade')) return go;
            const level = E.BUILDING[s.type === 17 ? 0 : 5].lv[s.level];
            return level == null ? go : { act: 'upgrade', cost: 700000 + level + E.VT[vt][1] };
        }
        function placed(x, s) {
            for (const [o, d] of x.near) x.near.set(o, Math.min(d, E.km(o.pos, s.pos)));
            x.k++;
            x.room--;
        }
        // What the builder finishes for this module counts as there.
        for (const q of queued) { const x = list.find((y) => y.w.name === q.need), s = byId.get(q.b); if (x && s) placed(x, s); }
        // Extensions being built for people who are ready: those vehicles are on their way.
        for (const x of list) for (const vt of x.vts) for (const s of x.near.keys()) {
            if (x.room <= 0 || step(s, vt).act !== 'wait') continue;
            const pids = take(s.id, trainingKey(E, vt, eduKeys), crewNeed(E, vt));
            if (!pids) continue;
            waiting.push({ b: s.id, name: s.name, vt, need: x.w.name, value: worth(x), pids });
            placed(x, s);
        }
        function pass(allowed, onPick) {
            const live = list.filter((x) => x.room > 0);
            while (live.length) {
                live.sort((a, b) => worth(b) - worth(a));
                const x = live[0];
                let top = null;
                x.vts.forEach((vt, order) => {
                    const key = trainingKey(E, vt, eduKeys), n = crewNeed(E, vt);
                    for (const [s, gap] of x.near) {
                        if (countAt(s.id, key) < n) continue;
                        const go = step(s, vt);
                        if (!allowed(s, vt, go)) continue;
                        const score = Math.min(gap, 60) - go.cost / 10000 - order * 3;
                        if (!top || score > top.score) top = { s, vt, key, n, gap, score, go };
                    }
                });
                if (!top) { live.shift(); continue; }
                const { s, vt, key, n, go } = top;
                onPick({ b: s.id, name: s.name, vt, key, pids: take(s.id, key, n), need: x.w.name, value: worth(x), gap: Math.round(top.gap) }, s, go);
                placed(x, s);
                if (x.room <= 0) live.shift();
            }
        }
        pass((s, vt, go) => go.act === 'buy', (pick, s) => {
            buy.push({ ...pick, cost: E.VT[pick.vt][1] });
            s.cars.push(pick.vt);
            E.park(s);
        });
        // Then the places themselves. A level is there at once, so its vehicle comes along.
        // An extension or a bigger station takes days: only that is paid now, and the
        // vehicle is left to the builder. One building project at a time.
        const upgrading = new Set();
        pass((s, vt, go) => maxPlace > 0 && !upgrading.has(s) && (go.act === 'upgrade' ? upgrading.size < maxUpgrade && !s.busyBuilding
            : go.cost - E.VT[vt][1] <= maxPlace && (go.act === 'level' || (go.act === 'ext' && !s.busyBuilding))), (pick, s, go) => {
            const car = E.VT[pick.vt][1];
            if (go.act === 'level') {
                places.push({ ...pick, act: 'level', place: go.cost - car, cost: go.cost });
                s.level++;
                s.cars.push(pick.vt);
                E.park(s);
            } else if (go.act === 'ext') {
                places.push({ ...pick, act: 'ext', small: s.small, ext: go.def[0], extName: go.def[1], place: go.def[2], cost: go.def[2] });
                s.own.set(go.def, 'building');
                s.busyBuilding = true;
            } else {
                places.push({ ...pick, act: 'upgrade', place: 700000, cost: 700000 });
                upgrading.add(s);
            }
        });

        // What is left over: crew ready, but the place is too dear or cannot be had now.
        const later = [];
        for (const x of list) {
            if (x.room <= 0) continue;
            for (const vt of x.vts) {
                const key = trainingKey(E, vt, eduKeys), n = crewNeed(E, vt);
                const at = [...x.near.keys()].filter((s) => countAt(s.id, key) >= n).map((s) => ({ s, r: step(s, vt) }))
                    .filter(({ r }) => ['ext', 'level', 'upgrade'].includes(r.act)).sort((a, b) => a.r.cost - b.r.cost);
                if (at.length) later.push({ need: x.w.name, vt, count: at.length, act: at[0].r.act, ext: at[0].r.def ? at[0].r.def[1] : '', cost: at[0].r.cost, b: at[0].s.id, name: at[0].s.name });
            }
        }

        const spare = {};
        for (const p of [...free.values()].flat()) for (const k of p.keys) spare[k] = (spare[k] || 0) + 1;
        return { crew, buy, places, waiting, later, spare };
    }

    MKS.module({
        id: 'idle-specialists',
        name: 'Specialisten zonder voertuig',
        short: 'Specialisten',
        icon: '🎓',
        category: 'tools',
        description: 'Zoekt in al je gebouwen personeel dat al een opleiding heeft maar op geen enkel voertuig staat, en legt dat naast de tekorten van Automatisch alarmeren. '
            + 'Je krijgt een lijst: welke lege voertuigen je meteen kunt bemannen (gratis) en welke voertuigen je kunt kopen waar het personeel al klaar staat. Is er geen plek, dan koopt hij die erbij: een level of een uitbreiding. '
            + 'Er wordt niets gekocht of gekoppeld voordat je op de knop klikt.',
        warning: '<b>De koopknop geeft je credits uit</b> en koppelt personeel aan voertuigen. Aantal en bedrag staan in de vraag die je eerst krijgt. '
            + 'De scan zelf leest alleen, maar opent wel één pagina per gebouw: draai hem af en toe, niet elk uur.',
        confirmOn: 'Let op: deze module kan voertuigen, levels en uitbreidingen kopen en personeel koppelen, maar alleen als je op de knop klikt.\n\nAanzetten?',
        at: 'ready',
        frames: 'top',
        pages: /^\/$/,
        pageNote: 'Werkt op de kaartpagina.',
        live: true,
        settings: [
            { key: 'buffer', label: 'Credits bewaren', type: 'number', default: 100000, min: 0, max: 1000000000, step: 50000, unit: 'cr', help: 'Dit bedrag blijft altijd staan.' },
            { key: 'maxPlace', label: 'Hoogste prijs voor een plek', type: 'number', default: 250000, min: 0, max: 2000000, step: 50000, unit: 'cr',
                help: 'Zoveel mag een level of uitbreiding voor één voertuig kosten, boven op het voertuig zelf. 0 = nooit plekken bijkopen.' },
            { key: 'maxUpgrade', label: 'Kleine stations vergroten, hoogstens', type: 'number', default: 3, min: 0, max: 50, step: 1, unit: 'per keer',
                help: 'Een vol klein station krijgt pas weer plek als het een groot station wordt: ongeveer 640.000 credits en 24 uur, daarna nog een level en het voertuig. 0 = nooit. Valt niet onder de hoogste prijs hierboven.' },
            { key: 'maxPerType', label: 'Hoogstens per tekort', type: 'number', default: 25, min: 1, max: 200, step: 1,
                help: 'Nooit meer voertuigen dan dit per tekort in één lijst. Bij een klein tekort minder.' },
            { advanced: true, key: 'lanes', label: 'Gelijktijdige verzoeken bij de scan', type: 'number', default: 3, min: 1, max: 4, step: 1 },
            { advanced: true, key: 'delayMs', label: 'Pauze per verzoek', type: 'number', default: 200, min: 100, max: 3000, step: 50, unit: 'ms' },
        ],
        engine: { scanFree, makePlan, crewNeed, trainingKey },

        run(ctx) {
            const E = MKS.engine('auto-expand-2');
            if (!E) { ctx.status('Automatisch uitbreiden 2.0 ontbreekt in deze versie', { tone: 'error' }); return { stop() {} }; }
            const SCAN_KEY = 'mks.idleSpecialists.scan.v1';
            const read = (key, fallback) => { try { return JSON.parse(GM_getValue(key, 'null')) ?? fallback; } catch (e) { return fallback; } };
            const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
            const token = () => document.querySelector('meta[name="csrf-token"]')?.content || '';
            const nl = ctx.nl, esc = ctx.esc;
            const VTN = (vt) => E.VT[vt][0];

            let scan = read(SCAN_KEY, null); // { at, done: [building ids], people: { building id: [[pid, keys]] }, busy, failed }
            let plan = null, credits = 0, busy = '', stopAsked = false, gone = false;
            const off = new Set(); // vehicle types the player unticked
            const log = [];
            const note = (text, tone = 'ok') => { log.unshift({ at: new Date().toLocaleTimeString('nl-NL'), text, tone }); log.length = Math.min(log.length, 200); ctx.refresh(); };
            // Places the game would not sell, and until when not to try them again.
            const NO_KEY = 'mks.idleSpecialists.refused.v2';
            const refusals = Object.fromEntries(Object.entries(read(NO_KEY, {})).filter(([, until]) => until > Date.now()));
            const refuse = (b, what, days) => { refusals[`${b}:${what}`] = Date.now() + days * 86400000; GM_setValue(NO_KEY, JSON.stringify(refusals)); };
            const saveScan = () => GM_setValue(SCAN_KEY, JSON.stringify(scan));

            class Refused extends Error {}
            async function request(url, opt = {}) {
                if (/coins/i.test(url)) throw new Error(`weigert coins-link: ${url}`);
                const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 60000);
                try {
                    const r = await fetch(url, { credentials: 'same-origin', signal: ctl.signal, ...opt });
                    if (r.status === 429 || r.status === 403) throw new Refused(`het spel weigert verzoeken (${r.status})`);
                    if (!r.ok) throw new Error(`${url.replace(/\d{5,}/g, '#')}: ${r.status}`);
                    return r;
                } finally { clearTimeout(t); }
            }
            const page = async (url) => (await request(url)).text();
            const json = async (url) => (await request(url, { cache: 'no-store' })).json();

            /* ----------------------------------------------------------------
             * SCAN — one page per building with staff. Kept while it runs, so
             * a reload in between goes on where it was.
             * -------------------------------------------------------------- */
            async function doScan(resume) {
                const buildings = (await json('/api/buildings')).filter((b) => b.enabled !== false && b.personal_count > 0 && E.BUILDING[b.building_type]);
                if (!resume) scan = { at: Date.now(), done: [], people: {}, failed: 0 };
                scan.busy = Date.now();
                const done = new Set(scan.done);
                const queue = buildings.filter((b) => !done.has(b.id));
                const total = buildings.length;
                let bad = 0, savedAt = Date.now(), refused = null;
                await Promise.all(Array.from({ length: Math.max(1, Math.min(4, ctx.cfg.lanes)) }, async () => {
                    while (queue.length && !stopAsked && !refused) {
                        const b = queue.shift();
                        try {
                            const people = scanFree(await page(`/buildings/${b.id}/schooling_personal_select`));
                            if (people.length) scan.people[b.id] = people; else delete scan.people[b.id];
                            bad = 0;
                        } catch (e) {
                            scan.failed++;
                            if (e instanceof Refused || ++bad >= 4) { refused = e; queue.unshift(b); return; }
                        }
                        done.add(b.id);
                        ctx.status(`Scannen: ${done.size} van ${total} gebouwen`, { tone: 'busy', progress: [done.size, total], dock: true });
                        if (Date.now() - savedAt > 5000) { savedAt = Date.now(); scan.done = [...done]; scan.busy = Date.now(); saveScan(); }
                        await sleep(ctx.cfg.delayMs);
                    }
                }));
                if (gone) return;
                scan.done = [...done];
                scan.busy = 0;
                scan.complete = !queue.length;
                scan.at = Date.now();
                saveScan();
                if (refused) throw refused;
                note(`${scan.complete ? 'scan klaar' : 'scan gestopt'}: ${Object.values(scan.people).flat().length} vrije mensen met een opleiding in ${Object.keys(scan.people).length} gebouwen${scan.failed ? `, ${scan.failed} pagina's mislukt` : ''}`, scan.failed ? 'warn' : 'ok');
            }

            /* ----------------------------------------------------------------
             * LIST — the scan against today's vehicles, places and shortages.
             * -------------------------------------------------------------- */
            // The builder's projects: its people are spoken for, and two buyers in one
            // building could each take the other's new vehicle for their own.
            function builderBusy() {
                const open = (read('mks.autoExpand2.state.v1', {}) || {}).projects || [];
                const all = [...open, ...inbox()];
                return { reserved: new Set(all.flatMap((p) => p.people || []).map(String)), taken: new Set(all.map((p) => Number(p.b))) };
            }
            async function makeList() {
                const [buildings, vehicles, c] = await Promise.all([json('/api/buildings'), json('/api/vehicles'), json('/api/credits')]);
                credits = Number(c.credits_user_current) || 0;
                const builder = read('mks.autoExpand2.state.v1', {}) || {};
                const { wishes } = E.readWishes({ needs: read('mks.autoDispatch.needs.v1', {}), drives: [], cfg: { minMissions: 2, specialWeight: 1 }, now: Date.now() });
                plan = makePlan({ E, buildings, vehicles, people: scan.people, wishes, eduKeys: builder.eduKeys || {}, ...builderBusy(), maxPerType: ctx.cfg.maxPerType,
                    maxPlace: ctx.cfg.maxPlace, maxUpgrade: ctx.cfg.maxUpgrade, queued: queue(), refused: (b, what) => (refusals[`${b}:${what}`] || 0) > Date.now() });
                plan.wishes = wishes.length;
            }
            /* What takes days goes to Automatisch uitbreiden 2.0: it keeps the crew reserved,
             * and buys the vehicle (and a level, after an upgrade) once the place is there. */
            const INBOX_KEY = 'mks.autoExpand2.inbox.v1';
            const inbox = () => read(INBOX_KEY, []);
            const queue = () => {
                const out = [...inbox(), ...((read('mks.autoExpand2.state.v1', {}) || {}).projects || []).filter((p) => p.q)];
                return out.filter((x, i) => out.findIndex((y) => y.q === x.q) === i);
            };
            function enqueue(x, hold) {
                if (queue().some((q) => q.b === x.b)) return false; // one per building
                GM_setValue(INBOX_KEY, JSON.stringify([...inbox(), { q: `${x.b}:${x.vt}:${Date.now()}`, b: x.b, name: x.name, vt: x.vt, need: x.need, value: x.value, people: x.pids, at: Date.now(), ...(hold ? { hold } : {}) }]));
                return true;
            }

            // What the button does: ticked types, best first, as far as the credits go.
            function chosen() {
                if (!plan) return { crew: [], buy: [], places: [], hand: [], cost: 0, short: 0, n: 0 };
                let left = credits - ctx.cfg.buffer, short = 0;
                const pay = (x) => { if (off.has(x.vt)) return false; if (x.cost > left) { short++; return false; } left -= x.cost; return true; };
                const crew = plan.crew.filter((x) => !off.has(x.vt)), buy = plan.buy.filter(pay), places = plan.places.filter(pay);
                const hand = plan.waiting.filter((x, i, all) => !off.has(x.vt) && all.findIndex((y) => y.b === x.b) === i);
                return { crew, buy, places, hand, short, cost: [...buy, ...places].reduce((n, x) => n + x.cost, 0), n: crew.length + buy.length + places.length + hand.length };
            }

            /* ----------------------------------------------------------------
             * DOING IT — every step is checked on the game's own page first,
             * and a purchase is never sent twice.
             * -------------------------------------------------------------- */
            // Puts trained, free people on a vehicle. Never takes anyone off another one.
            async function board(car, key, pids) {
                const doc = async () => new DOMParser().parseFromString(await page(`/vehicles/${car}/zuweisung`), 'text/html');
                const button = (d, pid) => d.querySelector(`a[personal_id="${pid}"]`);
                const before = await doc();
                for (const pid of pids) {
                    // Green = on no vehicle. The button is a switch, so never for someone who is on it.
                    const a = button(before, pid);
                    if (!a || !a.classList.contains('btn-success') || a.classList.contains('btn-assigned')) continue;
                    await request(`/vehicles/${car}/zuweisungDo/${pid}`, { method: 'POST', headers: { 'X-CSRF-Token': token() }, body: new URLSearchParams({ authenticity_token: token() }) });
                    await sleep(ctx.cfg.delayMs);
                }
                const after = await doc();
                return pids.filter((pid) => button(after, pid)?.classList.contains('btn-assigned')).length;
            }
            async function stillFree(x) {
                const now = new Map(scanFree(await page(`/buildings/${x.b}/schooling_personal_select`)));
                return x.pids.every((pid) => (now.get(pid) || []).includes(x.key));
            }
            // The new vehicle's id, or null with the reason in the log.
            async function buyCar(x) {
                const [building, market] = [E.scanBuilding(await page(`/buildings/${x.b}`)), E.scanMarket(await page(`/buildings/${x.b}/vehicles/new`))];
                if (building.max != null && building.used >= building.max) { note(`${x.name}: toch geen plek voor ${VTN(x.vt)}`, 'warn'); return null; }
                const btn = market.find((m) => m.vt === x.vt);
                if (!btn || btn.off || !/\/credits(\?|$)/.test(btn.href)) { note(`${x.name}: ${VTN(x.vt)} is hier nu niet te koop`, 'warn'); return null; }
                let after = E.scanBuilding(await page(btn.href));
                const fresh = () => after.cars.find((id) => !building.cars.includes(id));
                if (!fresh()) after = E.scanBuilding(await page(`/buildings/${x.b}`));
                if (!fresh()) note(`${x.name}: ${VTN(x.vt)} kopen lukte niet`, 'warn');
                return fresh() || null;
            }
            const postTo = async (href) => (await request(href, { method: 'POST', headers: { 'X-CSRF-Token': token() }, body: new URLSearchParams({ authenticity_token: token() }) })).text();
            // Buys the place. Never for more than the list said. Returns what it cost (0 = there
            // was room after all), or null with the reason in the log.
            async function buyPlace(x) {
                const look = async () => E.scanBuilding(await page(`/buildings/${x.b}`));
                const no = (why, what, days) => { if (what != null) refuse(x.b, what, days); note(`${x.name}: ${why}`, 'warn'); return null; };
                const dear = (cost) => no(`plek kost ${nl(cost)} in plaats van ${nl(x.place)} credits, niet gekocht`);
                const p = await look();
                if (x.act === 'level') {
                    // A free spot can be one that is kept for another type: ask the shop.
                    if (p.max != null && p.used < p.max && E.scanMarket(await page(`/buildings/${x.b}/vehicles/new`)).some((m) => m.vt === x.vt && !m.off)) return 0;
                    const read = async () => E.scanLevel(await page(`/buildings/${x.b}/expand`));
                    const next = await read();
                    if (!next) return no('geen level te koop', 'level', 14);
                    if (next.cost > x.place) return dear(next.cost);
                    await request(next.href);
                    const again = await read();
                    if (again && again.level === next.level && again.cost === next.cost) return no('level kopen lukte niet', 'level', 1);
                    return next.cost;
                }
                if (x.act === 'ext') {
                    const offer = E.offerOf(p.exts, x.extName);
                    if (!offer || !offer.cost) return no(`uitbreiding "${x.extName}" is hier nu niet te koop`, x.ext, 3);
                    if (offer.cost > x.place) return dear(offer.cost);
                    const said = E.scanAlerts(await postTo(offer.href));
                    if ((await look()).exts.some((e) => e.id === offer.id)) return no(`uitbreiding "${x.extName}" kopen lukte niet${said ? ` (spel: "${said}")` : ''}`, x.ext, /vereiste voorwaarden/i.test(said) ? 14 : 1);
                    return offer.cost;
                }
                if (!p.small || !p.small.cost) return no('station vergroten kan nu niet', 'upgrade', 3);
                if (p.small.cost > x.place) return dear(p.small.cost);
                await postTo(p.small.href);
                if ((await look()).small) return no('station vergroten lukte niet', 'upgrade', 3);
                refuse(x.b, 'upgrade', 2); // the station still counts as small while it is being built
                return p.small.cost;
            }
            const used = (x) => {
                const list = (scan.people[x.b] || []).filter(([pid]) => !x.pids.includes(pid));
                if (list.length) scan.people[x.b] = list; else delete scan.people[x.b];
            };
            async function doList() {
                const todo = chosen(), jobs = [...todo.crew, ...todo.buy, ...todo.places];
                let crewed = 0, bought = 0, placed = 0, spent = 0, bad = 0;
                try {
                    // Extensions that were already being built: the builder takes it from here.
                    const handed = todo.hand.filter((x) => enqueue(x)).length;
                    if (handed) note(`${handed} voertuig(en) in de wachtrij van Automatisch uitbreiden 2.0 gezet`);
                    for (const [i, x] of jobs.entries()) {
                        if (stopAsked) break;
                        if (i % 20 === 0 && await MKS.remoteStop()) { note('gestopt: STOP-bestand in je log-repository', 'warn'); break; }
                        ctx.status(`${i + 1} van ${jobs.length}: ${VTN(x.vt)} in ${x.name}`, { tone: 'busy', progress: [i, jobs.length], dock: true });
                        try {
                            if (builderBusy().taken.has(x.b)) { note(`${x.name}: Automatisch uitbreiden is hier bezig, overgeslagen`, 'idle'); continue; }
                            if (!(await stillFree(x))) { used(x); note(`${x.name}: personeel voor ${VTN(x.vt)} is intussen bezet, overgeslagen`, 'idle'); continue; }
                            let car = x.car;
                            if (x.act) {
                                const paid = await buyPlace(x);
                                if (paid == null) continue;
                                if (paid) { placed++; spent += paid; }
                                if (x.act !== 'level') {
                                    enqueue(x, x.act === 'upgrade' ? Date.now() + 24.5 * 3600000 : 0);
                                    note(`${x.name}: ${x.act === 'ext' ? `uitbreiding "${x.extName}"` : 'station vergroten'} gestart (${nl(paid)} cr), ${VTN(x.vt)} staat in de wachtrij van Automatisch uitbreiden 2.0`);
                                    bad = 0;
                                    continue;
                                }
                                if (paid) note(`${x.name}: level gekocht (${nl(paid)} cr)`);
                            }
                            if (!car) {
                                car = await buyCar(x);
                                if (!car) continue;
                                bought++;
                                spent += E.VT[x.vt][1];
                            }
                            const on = await board(car, x.key, x.pids);
                            used(x);
                            if (on === x.pids.length) { crewed++; note(`${VTN(x.vt)} in ${x.name}: ${x.car ? '' : `gekocht (${nl(E.VT[x.vt][1])} cr), `}${on} pers. gekoppeld`); }
                            else note(`${VTN(x.vt)} in ${x.name}: ${x.car ? '' : 'gekocht, maar '}${on} van ${x.pids.length} pers. gekoppeld`, 'warn');
                            bad = 0;
                        } catch (e) {
                            if (!x.act || x.act === 'level') used(x); // not tried again from this list: the order may have arrived
                            note(`${x.name}, ${VTN(x.vt)}: ${e.message}`, 'error');
                            if (e instanceof Refused || ++bad >= 3) { note('gestopt na fouten', 'error'); break; }
                        }
                        await sleep(ctx.cfg.delayMs);
                    }
                } finally { saveScan(); }
                note(`klaar: ${bought} voertuig(en) en ${placed} plek(ken) gekocht voor ${nl(spent)} credits, ${crewed} voertuig(en) bemand`);
            }

            /* ----------------------------------------------------------------
             * DASHBOARD
             * -------------------------------------------------------------- */
            async function job(name, fn) {
                if (busy) return;
                busy = name;
                stopAsked = false;
                buttons();
                let failed = null;
                try { await fn(); } catch (e) { failed = e; ctx.err(e); note(`fout: ${e.message}`, 'error'); }
                if (!gone && scan) { try { await makeList(); } catch (e) { failed = failed || e; ctx.err(e); } }
                busy = '';
                if (gone) return;
                buttons();
                idle(failed);
            }
            function idle(e) {
                const c = chosen();
                ctx.status(e ? `Fout: ${e.message}` : !scan ? 'Nog niet gescand' : `${c.crew.length} te bemannen, ${c.buy.length} te kopen, ${c.places.length} plekken erbij (${nl(c.cost)} cr)`, { tone: e ? 'error' : 'idle' });
                ctx.refresh();
            }
            function buttons() {
                if (gone) return;
                const c = chosen(), n = c.n, levels = c.places.filter((x) => x.act === 'level').length, exts = c.places.filter((x) => x.act === 'ext').length, ups = c.places.length - levels - exts;
                const open = scan && !scan.complete && Date.now() - scan.at < 12 * 3600000;
                ctx.actions(busy ? [{ label: 'Stop', kind: 'danger', run: () => { stopAsked = true; } }] : [
                    { label: open ? 'Verder scannen' : 'Scan alle gebouwen', kind: n ? '' : 'primary', run: () => { job('scan', () => doScan(open)); },
                        confirm: 'Alle gebouwen met personeel nalopen?\n\nDit leest één pagina per gebouw en verandert niets.' },
                    { label: 'Lijst bijwerken', hidden: !scan, title: 'Zelfde scan, met de voertuigen, plekken en tekorten van nu', run: () => { job('lijst', async () => {}); } },
                    { label: `Koop en bemant (${n})`, kind: 'primary', hidden: !n, run: () => { job('kopen', doList); },
                        confirm: [`Samen ${nl(c.cost)} credits:`, c.buy.length && `- ${c.buy.length} voertuig(en) met hun personeel erop`, levels && `- ${levels} level(s), elk met een voertuig en personeel`,
                            exts && `- ${exts} uitbreiding(en)`, ups && `- ${ups} klein(e) station(s) vergroten (24 uur)`,
                            exts + ups + c.hand.length && `- ${exts + ups + c.hand.length} voertuig(en) in de wachtrij: Automatisch uitbreiden 2.0 koopt en bemant ze zodra de plek klaar is, buiten dit bedrag`, c.crew.length && `- ${c.crew.length} voertuig(en) die je al hebt bemannen (gratis)`, '\nDoorgaan?'].filter(Boolean).join('\n') },
                ]);
            }
            const table = (head, rows) => `<div class="mks-tblwrap"><table class="mks-tbl"><thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
            const link = (b, name) => `<a href="/buildings/${b}" target="_blank">${esc(name)}</a>`;
            const HOW = { ext: 'uitbreiding', level: 'level', upgrade: 'station vergroten' };
            ctx.panel((el) => {
                const parts = [];
                if (!scan) parts.push('<p class="mks-note">Klik op <b>Scan alle gebouwen</b>. Daarna zie je hier wie er vrij is en wat je daarmee kunt.</p>');
                else parts.push(`<p class="mks-note">Laatste scan: ${new Date(scan.at).toLocaleString('nl-NL')}${scan.complete ? '' : ' (niet af)'}. Voor elke aankoop wordt opnieuw gekeken of personeel en plek er nog zijn.</p>`);
                if (plan) {
                    const c = chosen();
                    const types = new Map();
                    const row = (x) => { if (!types.has(x.vt)) types.set(x.vt, { crew: 0, buy: 0, level: 0, ext: 0, cost: 0, need: '' }); return types.get(x.vt); };
                    for (const x of plan.crew) row(x).crew++;
                    for (const x of plan.buy) { const t = row(x); t.buy++; t.cost += x.cost; t.need = x.need; }
                    for (const x of plan.places) { const t = row(x); t[x.act === 'level' ? 'level' : 'ext']++; t.cost += x.cost; t.need = x.need; }
                    if (types.size) {
                        parts.push(table(['', 'Voertuig', 'Te bemannen', 'Te kopen', 'Met level', 'Uitbreiding of vergroten', 'Kosten nu', 'Voor tekort'], [...types].map(([vt, t]) => `<tr><td><input type="checkbox" data-vt="${vt}" ${off.has(vt) ? '' : 'checked'} ${busy ? 'disabled' : ''}></td>
                            <td>${esc(VTN(vt))}</td><td class="mono">${t.crew || ''}</td><td class="mono"><b>${t.buy || ''}</b></td><td class="mono">${t.level || ''}</td><td class="mono">${t.ext || ''}</td><td class="mono">${t.cost ? nl(t.cost) : ''}</td><td>${esc(t.need)}</td></tr>`)));
                        if (c.short) parts.push(`<p class="mks-note">${c.short} aankopen vallen nu af: je hebt ${nl(credits)} credits en bewaart er ${nl(ctx.cfg.buffer)}.</p>`);
                    } else parts.push('<p class="mks-note">Geen passend vrij personeel gevonden voor een lege wagen of een tekort.</p>');
                    if (!plan.wishes) parts.push('<p class="mks-note">Er zijn nog geen tekorten bekend. Laat Automatisch alarmeren een tijd draaien en klik dan op <b>Lijst bijwerken</b>.</p>');
                    const all = [...plan.crew, ...plan.buy, ...plan.places];
                    const what = (x) => (!x.act ? '' : x.act === 'level' ? 'level' : x.act === 'ext' ? `alleen uitbreiding: ${x.extName}` : 'alleen station vergroten');
                    if (all.length) parts.push(ctx.fold('list', 'Per gebouw', table(['Gebouw', 'Voertuig', 'Personeel', 'Plek', 'Kosten nu'], all.slice(0, 400)
                        .map((x) => `<tr><td>${link(x.b, x.name)}</td><td>${esc(VTN(x.vt))}</td><td class="mono">${x.pids.length}</td><td>${esc(what(x))}</td><td class="mono">${x.car ? 'gratis' : nl(x.cost)}</td></tr>`)), { count: all.length }));
                    const line = queue(), late = inbox().some((x) => Date.now() - x.at > 180000);
                    if (late) parts.push('<p class="mks-note"><b>Zet Automatisch uitbreiden 2.0 aan</b>: er staan voertuigen in de wachtrij die hij moet afmaken.</p>');
                    if (line.length + c.hand.length) parts.push(ctx.fold('waiting', 'Wachtrij: plek in aanbouw', table(['Gebouw', 'Voertuig', 'Stand'], [...line.map((x) => [x, x.wait || (x.hold ? 'station wordt vergroot' : 'wacht op Automatisch uitbreiden 2.0')]), ...c.hand.map((x) => [x, 'nog niet in de wachtrij: klik op Koop en bemant'])]
                        .map(([x, how]) => `<tr><td>${link(x.b, x.name)}</td><td>${esc(VTN(x.vt))}</td><td>${esc(how)}</td></tr>`)), { count: line.length + c.hand.length }));
                    if (plan.later.length) parts.push(ctx.fold('later', 'Plek te duur of nu niet te koop', table(['Voertuig', 'Gebouwen', 'Goedkoopste', 'Nodig', 'Samen met voertuig'], plan.later
                        .map((x) => `<tr><td>${esc(VTN(x.vt))}</td><td class="mono">${x.count}</td><td>${link(x.b, x.name)}</td><td>${HOW[x.act]}${x.ext ? `: ${esc(x.ext)}` : ''}</td><td class="mono">${nl(x.cost)}</td></tr>`)), { count: plan.later.length }));
                    const names = {};
                    for (const [vt, v] of Object.entries(E.VT)) { const k = v[4] && E.EDU[norm(v[4])]; if (k) (names[k] ||= { name: v[4], cars: [] }).cars.push(VTN(vt)); }
                    const spare = Object.entries(plan.spare).filter(([k]) => names[k]).sort((a, b) => b[1] - a[1]);
                    if (spare.length) parts.push(ctx.fold('spare', 'Daarna nog vrij, per opleiding', table(['Opleiding', 'Mensen', 'Voor'], spare
                        .map(([k, n]) => `<tr><td>${esc(names[k].name)}</td><td class="mono">${n}</td><td>${esc(names[k].cars.slice(0, 5).join(', '))}</td></tr>`)), { count: spare.length }));
                }
                if (log.length) parts.push(ctx.fold('log', 'Logboek', table(['Tijd', 'Wat'], log.map((l) => `<tr><td class="mono mks-dim">${l.at}</td><td class="${l.tone === 'warn' ? 't-warn' : l.tone === 'error' ? 't-error' : ''}">${esc(l.text)}</td></tr>`)), { open: true, count: log.length }));
                el.innerHTML = parts.join('');
                el.querySelectorAll('input[data-vt]').forEach((i) => i.addEventListener('change', () => {
                    const vt = Number(i.dataset.vt);
                    if (i.checked) off.delete(vt); else off.add(vt);
                    buttons();
                    idle();
                }));
            });
            ctx.onSettings((cfg, key) => {
                if (busy) return;
                if (scan && /^max/.test(key)) { job('lijst', async () => {}); return; }
                buttons();
                idle();
            });
            buttons();
            idle();
            // Reading only: a scan the page reload cut off goes on by itself. Buying never does.
            const timer = setTimeout(() => {
                if (gone || busy || !scan) return;
                if (scan.busy && Date.now() - scan.busy < 15 * 60000) job('scan', () => doScan(true));
                else job('lijst', async () => {});
            }, 4000);
            return { stop() { gone = true; stopAsked = true; clearTimeout(timer); } };
        },
    });
})();
