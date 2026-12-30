// Tests for Automatisch uitbreiden 2.0:  node tools/expand-2.test.js
// The engine plays against a small imitation of the game (class Game below), page for page.
const fs = require('fs');
const path = require('path');
const assert = require('assert');

let def;
new Function('MKS', fs.readFileSync(path.join(__dirname, '../src/modules/auto-expand-2.js'), 'utf8'))({ module: (d) => { def = d; } });
const E = def.engine;
const DAY = 86400000;
const defaults = Object.fromEntries(def.settings.map((s) => [s.key, s.default]));
const nl = (n) => n.toLocaleString('de-DE');

class Game {
    constructor({ credits = 1e6, buildings = [], vehicles = [], refuseExt = () => false, posts = [] } = {}) {
        Object.assign(this, { credits, refuseExt, posts, requests: [], bad: [], spentAll: 0, busy: 0, most: 0, status: 0, nextCar: 9000, nextB: 500, nextP: 100000 });
        this.b = buildings.map((x) => ({ latitude: 52, longitude: 5, level: 0, extensions: [], personal_count: 40, enabled: true, small_building: false, caption: `B${x.id}`,
            personal_count_target: 300, hiring_automatic: true, leitstelle_building_id: 1, ...x }));
        this.v = vehicles.map((x, i) => ({ id: i + 1, ...x }));
        this.people = {};
        for (const b of this.b) this.people[b.id] = Array.from({ length: Math.min(b.personal_count, 60) }, () => ({ pid: String(this.nextP++), edu: {}, car: null, school: false }));
    }
    type(b) { return b.small_building ? { 0: 17, 5: 18 }[b.building_type] : b.building_type; }
    parking(b) { const s = E.site(b, []); return s.max; }
    pay(n) { if (this.credits < n) return false; this.credits -= n; this.spentAll += n; return true; }
    building(b) {
        const spec = E.BUILDING[this.type(b)], cars = this.v.filter((v) => v.building_id === b.id);
        const ext = spec.ext.filter((d) => !b.extensions.some((e) => e.type_id === d[0])).map((d) => `<tr><td><b>${d[1]}</b><br>Maakt voertuigen mogelijk</td><td>7 dagen</td>
            <td><a data-method="post" class='btn' href="/buildings/${b.id}/extension/credits/${d[0]}?x=1">${nl(d[2])} Credits</a> <a href="/buildings/${b.id}/extension/coins/${d[0]}">20 Coins</a></td></tr>`).join('');
        const school = [4, 8].includes(b.building_type) && !b.used ? `<form action="/buildings/${b.id}/education" method="post"><input type="hidden" name="authenticity_token" value="t&amp;1">
            <select name="education_select"><option value=""></option><option value="gw_messtechnik:3">Verkenningseenheid Brandweer (3 Dagen)</option><option value="ovd_p:7">Officier van Dienst - Politie (7 Dagen)</option><option value="police_heli:7">Politiehelikopter (7 Dagen)</option></select>
            <input type="submit" name="commit" value="Opleiden"></form>` : '';
        return `<html><script>var a = "Voertuigen: 9 van maximaal 9";</script><body><dl><dt>Voertuigen:</dt><dd>${cars.length} van maximaal ${this.parking(b)}</dd></dl>${this.say || ''}
            <table>${ext}</table>${school}${cars.length ? `<table id="vehicle_table">${cars.map((v) => `<tr><td><a href="/vehicles/${v.id}">x</a><a href="/vehicles/${v.id}/edit">e</a></td></tr>`).join('')}</table>` : ''}</body></html>`;
    }
    async fetch(url, opt = {}) {
        this.most = Math.max(this.most, ++this.busy);
        await new Promise((go) => { setImmediate(go); });
        this.busy--;
        const u = new URL(url), p = u.pathname, post = opt.method === 'POST';
        this.requests.push(`${post ? 'POST ' : ''}${p}`);
        if (/coins/.test(p)) this.bad.push(p);
        const out = (body, status = 200) => ({ ok: status < 400, status, url, text: async () => body, json: async () => JSON.parse(JSON.stringify(body)) });
        if (this.status) return out('', this.status);
        if (post) assert.strictEqual(opt.headers['X-CSRF-Token'], 'tok');
        if (/^\/tiles/.test(p)) return out({ posts: p === '/tiles/52_5.json' ? this.posts : [] });
        if (p === '/api/buildings') return out(this.b.map((b) => ({ ...b })));
        if (p === '/api/vehicles') {
            const on = {};
            for (const l of Object.values(this.people)) for (const y of l) if (y.car) on[y.car] = (on[y.car] || 0) + 1;
            return out(this.v.map((v) => ({ ...v, assigned_personnel_count: on[v.id] || null })));
        }
        if (p === '/api/credits') return out({ credits_user_current: this.credits, credits_user_total: 1 });
        if (p === '/einsaetze.json') return out(this.types || []);
        if (p === '/api/alliance_buildings') return out([]);
        if (p === '/schoolings') return out('<table></table>');
        if (p === '/buildings/new') return out(`<form action="/buildings"><input name="authenticity_token" type="hidden" value="t"><input type="text" name="building[name]" value="">
            ${[0, 17, 11, 5, 18, 4, 9].map((t) => `<input type="submit" id="build_credits_${t}" name="commit" value="Bouwen (${nl(E.BUILDING[t].cost)} Credits)">`).join('')}</form>`);
        const body = new URLSearchParams(opt.body || '');
        if (p === '/buildings' && post) {
            const t = Number(body.get('building[building_type]')), small = t === 17 || t === 18;
            assert(this.pay(E.BUILDING[t].cost));
            const b = { id: this.nextB++, caption: body.get('building[name]'), building_type: small ? (t === 17 ? 0 : 5) : t, small_building: small, latitude: Number(body.get('building[latitude]')), longitude: Number(body.get('building[longitude]')),
                level: 0, extensions: [], personal_count: 2, personal_count_target: 300, hiring_automatic: true, enabled: true, leitstelle_building_id: 1 };
            this.b.push(b);
            this.people[b.id] = [];
            return out('ok');
        }
        const car = p.match(/^\/vehicles\/(\d+)\/zuweisung(?:Do\/(\d+))?$/);
        if (car) {
            const v = this.v.find((x) => x.id === Number(car[1])), list = this.people[v.building_id];
            if (car[2]) { const x = list.find((y) => y.pid === car[2]); x.car = x.car ? null : v.id; return out('ok'); }
            return out(list.map((x) => `<a class="btn ${x.car === v.id ? 'btn-success btn-assigned' : 'btn-default'}" personal_id="${x.pid}" href="#">+</a>`).join(''));
        }
        const m = p.match(/^\/buildings\/(\d+)(\/.*)?$/), b = m && this.b.find((x) => x.id === Number(m[1])), rest = m ? m[2] || '' : '';
        if (!b) return out('', 404);
        this.say = '';
        if (!rest) return out(this.building(b));
        const spec = E.BUILDING[this.type(b)];
        let x;
        if ((x = rest.match(/^\/extension\/credits\/(-?\d+)$/)) && post) {
            const d = spec.ext.find((e) => e[0] === Number(x[1]));
            if (this.refuseExt(b, d)) { this.say = '<div class="alert alert-danger">Dit gebouw voldoet niet aan alle vereiste voorwaarden</div>'; return out(this.building(b)); }
            assert(this.pay(d[2]));
            b.extensions.push({ caption: d[1], type_id: d[0], available: false });
            return out(this.building(b));
        }
        if (rest === '/vehicles/new') return out(Object.entries(E.VT).filter(([vt, v]) => v[3].includes(this.type(b))).map(([vt]) => {
            const defs = spec.ext.filter((d) => d[4].includes(Number(vt))), ok = !defs.length || defs.some((d) => b.extensions.some((e) => e.type_id === d[0] && e.available));
            return `<a href="/buildings/${b.id}/vehicle/${b.id}/${vt}/credits?building=${b.id}" class="btn buy-vehicle-btn ${ok ? '' : 'disabled'}">Koop</a>`;
        }).join(''));
        if ((x = rest.match(/^\/vehicle\/\d+\/(\d+)\/credits$/))) {
            assert(this.v.filter((v) => v.building_id === b.id).length < this.parking(b), 'no spot');
            assert(this.pay(E.VT[x[1]][1]), 'no money');
            this.v.push({ id: this.nextCar++, building_id: b.id, vehicle_type: Number(x[1]) });
            return out(this.building(b));
        }
        if (rest === '/expand') return out(spec.lv[b.level] ? `<a href="/buildings/${b.id}/expand_do/credits?level=${b.level + 1}">Level ${b.level + 1}: ${nl(spec.lv[b.level])} Credits</a>` : 'klaar');
        if (rest === '/expand_do/credits') { assert(this.pay(spec.lv[b.level])); b.level++; return out('ok'); }
        if (rest === '/schooling_personal_select') return out(`<table>${this.people[b.id].map((y) => `<tr><td><input type="checkbox" class="schooling_checkbox" value="${y.pid}" ${Object.keys(y.edu).map((k) => `${k}="true"`).join(' ')} ${y.school ? 'disabled="disabled"' : ''}></td><td>${y.car ? 'wagen' : ''}</td></tr>`).join('')}</table>`);
        if (rest === '/education' && post) {
            const ids = body.getAll('personal_ids[]'), key = body.get('education_select').split(':')[0];
            assert.strictEqual(body.get('authenticity_token'), 't&1');
            assert.strictEqual(body.get('commit'), 'Opleiden');
            assert.strictEqual(new Set(ids).size, ids.length);
            this.classes = [...(this.classes || []), { key, ids }];
            for (const l of Object.values(this.people)) for (const y of l) if (ids.includes(y.pid)) { assert(!y.school && !y.car); y.school = key; }
            b.used = true;
            return out('ok');
        }
        return out('', 404);
    }
    // Time passes: what was being built and taught is done.
    finish() {
        for (const b of this.b) { b.used = false; b.extensions.forEach((e) => { e.available = true; }); }
        for (const l of Object.values(this.people)) for (const y of l) if (y.school) { y.edu[y.school] = 1; y.school = false; }
    }
}
const off = { doGrow: false, doUnlock: false, fillSpots: false, doHire: false, doSchools: false, gapMs: 0 };
const need = (credits, n = 20, at = [52, 5]) => ({ missions: n, last: Date.now(), pos: Array.from({ length: n }, (_, i) => [at[0], at[1], Date.now() - i * 60000, credits]) });
function play(game, { needs = {}, cfg = {}, state } = {}) {
    const events = [];
    const io = { fetch: (u, o) => game.fetch(u, o), emit: (t, d) => events.push([t, d]), wait: () => new Promise((go) => { setImmediate(go); }), store: { get: async () => null, set: async () => {} } };
    const start = { base: 'https://game.test', token: 'tok', dataBase: 'https://game.test/tiles/', cfg: { ...defaults, ...off, ...cfg }, state, needs: JSON.stringify({ types: needs, other: {} }) };
    const r = E.createRunner(io, start);
    r.feed(start);
    r.events = events;
    r.warns = () => events.filter((e) => e[0] === 'warn').map((e) => e[1]);
    r.later = () => r.state.projects.forEach((p) => { p.next = 0; });
    return r;
}
const cars = (g, vt) => g.v.filter((v) => v.vehicle_type === vt).map((v) => v.building_id);

const tests = {
    'pages: scripts, quotes and coins links do not confuse the reader'() {
        const p = E.scanBuilding(`<script>"Voertuigen: 1 van maximaal 2"</script>Voertuigen:</dt> <dd>3 van maximaal 12</dd><a title="a > b" href='/buildings/7/extension/credits/3'>Voor 200.000&nbsp;Credits</a>
            <a href="/buildings/7/small_expand">Gebouw upgraden (630.736 credits)</a>`);
        assert.deepStrictEqual([p.used, p.max, p.exts[0].id, p.exts[0].cost, p.small.cost], [3, 12, 3, 200000, 630736]);
    },
    'forms: checked boxes, chosen options, files left out'() {
        const f = E.scanForm(`<form action="/x/education"><input type=hidden name=a value="1 &amp; 2"><input type="checkbox" name="b" value="1"><input type="checkbox" name="c" checked>
            <input type="file" name="img"><select name="s"><option value="1">een</option><option value="2" selected>twee</option></select><textarea name="t">hoi</textarea><input type="submit" name="commit" value="Ja"></form>`, /education$/);
        assert.strictEqual(E.formBody(f, { commit: 'Ja' }, [['p[]', '5'], ['p[]', '6']]), 'a=1+%26+2&c=on&t=hoi&s=2&commit=Ja&p%5B%5D=5&p%5B%5D=6');
    },
    'parking: spots kept for a type are no use to another'() {
        const s = E.site({ id: 1, building_type: 11, latitude: 52, longitude: 5, personal_count: 50, extensions: [{ caption: 'Mobiele Eenheid, Sectie', type_id: 2, available: true }] }, [35, 39, 40, 40, 40]);
        assert.strictEqual(E.fits(s, 40), false);
        const r = E.route(s, 40);
        assert.deepStrictEqual([r.act, r.def[1]], ['ext', 'Mobiele Eenheid, 2e Sectie']);
    },
    'the numbers the game gives extensions are not ours: names decide'() {
        const ext = (type_id, caption, x = {}) => ({ type_id, caption, available: true, enabled: true, ...x });
        const hq = E.site({ id: 1, building_type: 11, latitude: 52, longitude: 5, personal_count: 50, extensions: [ext(0, '2e OvD-P'), ext(4, 'Arrestantenvervoer'), ext(7, 'Bereden Brigade', { enabled: false }), ext(9, 'Drone Team Politie')] }, [35, 35, 58, 73]);
        assert.deepStrictEqual([hq.max, E.route(hq, 54).act, E.route(hq, 54).def[1], E.route(hq, 58).act, E.fits(hq, 75)], [11, 'ext', 'Arrestatieteam', 'buy', false], 'switched off: counts, but nothing is bought for it');
        const exts = [{ id: 26, text: 'Rietkapbrandbestrijding Voertuigen: DB-RI' }, { id: 6, text: 'Mobiele Eenheid, 2e Sectie' }, { id: 20, text: 'Verzorgingseenheid Voertuigen: DB-VZ' }];
        assert.strictEqual(E.offerOf(exts, 'Verzorgingseenheid').id, 20);
        assert.strictEqual(E.offerOf(exts, 'Mobiele Eenheid, Sectie'), undefined);
    },
    'spots: GGB, trailers and containers as the game counts them'() {
        const post = E.site({ id: 1, building_type: 3, level: 6, latitude: 52, longitude: 5, personal_count: 50, extensions: [{ caption: 'Grootschalige Geneeskundige Bijstand', available: true }] }, [16, 16, 16, 16, 16, 16, 38, 101]);
        assert.deepStrictEqual([post.max, E.fits(post, 38), E.fits(post, 101), E.fits(post, 100)], [9, false, false, true]);
        const fire = E.site({ id: 1, building_type: 0, level: 0, latitude: 52, longitude: 5, personal_count: 50, extensions: [{ caption: 'Schuimblussing', available: true }, { caption: 'Haakarmbak parkeerplaats', available: true }] }, [69, 27]);
        assert.deepStrictEqual([fire.max, fire.open, E.fits(fire, 29), E.fits(fire, 69)], [1, 1, false, true]);
    },
    'small station: it can build the special extensions itself'() {
        const s = E.site({ id: 1, building_type: 0, small_building: true, latitude: 52, longitude: 5, personal_count: 50 }, []);
        assert.strictEqual(E.route(s, 100).act, 'no', 'GGB is for full stations');
        assert.strictEqual(E.route(s, 129).def[1], 'Team Digitale Verkenning');
        assert.strictEqual(E.route(s, 83).act, 'ext');
    },
    async 'plain shortage: level and vehicle in one round, crew counted'() {
        const g = new Game({ buildings: [{ id: 2, building_type: 0 }], vehicles: [{ building_id: 2, vehicle_type: 8 }] });
        const r = play(g, { needs: { Redvoertuig: need(5000) } });
        await r.once();
        assert.deepStrictEqual(cars(g, 18), [2]);
        assert.strictEqual(g.b[0].level, 1);
        assert.strictEqual(r.state.projects.length, 0);
        assert.strictEqual(r.state.total.spent, 1e6 - g.credits);
        assert.deepStrictEqual(r.warns(), []);
    },
    async 'trained vehicle: class of ten, then bought, then crew on board'() {
        const g = new Game({ buildings: [{ id: 2, building_type: 0, level: 3 }, { id: 3, building_type: 0, level: 3, latitude: 52.3 }, { id: 4, building_type: 4, personal_count: 0 }] });
        const r = play(g, { needs: { 'Dienstbus Verkenningseenheid Brandweer': need(9000, 20) } });
        await r.once();
        assert.strictEqual(g.classes.length, 1);
        assert.strictEqual(g.classes[0].ids.length, 10);
        assert.strictEqual(g.v.length, 0, 'no vehicle before the crew is trained');
        g.finish(); r.later();
        await r.once();
        assert.deepStrictEqual(cars(g, 11).sort(), [2, 3], 'spread over both stations');
        for (const v of g.v) assert.strictEqual(g.people[v.building_id].filter((p) => p.car === v.id).length, 2);
        assert.deepStrictEqual(r.warns(), []);
    },
    async 'the vehicle a new headquarters brings along: its crew is trained and assigned, nothing bought'() {
        const g = new Game({ buildings: [{ id: 2, building_type: 11, personal_count: 2 }, { id: 4, building_type: 8, personal_count: 0 }], vehicles: [{ building_id: 2, vehicle_type: 35 }] });
        const r = play(g, { needs: { 'Officier van Dienst - Politie': need(9000, 20) }, cfg: { doExtensions: false } });
        await r.once();
        assert.deepStrictEqual(g.classes.map((c) => [c.key, c.ids.length]), [['ovd_p', 2]]); // the spare seat goes to a colleague
        g.finish(); r.later();
        await r.once();
        assert.deepStrictEqual([g.people[2].filter((p) => p.car === 1).length, g.v.length, g.spentAll, r.state.projects.length], [1, 1, 0, 0]);
        await r.once();
        assert.strictEqual(r.state.projects.length, 0, 'crewed: left alone');
        assert.deepStrictEqual(r.warns(), []);
    },
    async 'queued by another module: waits for the bigger station, then level, vehicle and crew'() {
        const lv = E.BUILDING[17].lv.length;
        const g = new Game({ credits: 1e6, buildings: [{ id: 1, building_type: 0, small_building: true, level: lv }], vehicles: Array.from({ length: E.site({ id: 1, building_type: 0, small_building: true, level: lv }, []).max }, () => ({ building_id: 1, vehicle_type: 8 })) });
        g.people[1][0].edu.elw2 = 1;
        const r = play(g), who = g.people[1][0].pid;
        const item = { q: 'a', b: 1, name: 'B1', vt: 19, need: 'HOvD', value: 1e6, people: [who], hold: Date.now() + 1e6 };
        r.feed({ inbox: JSON.stringify([item]) });
        r.feed({ inbox: JSON.stringify([item]) }); // the page had not heard yet
        assert.strictEqual(r.state.projects.length, 1);
        assert.deepStrictEqual(r.events.filter((e) => e[0] === 'queued').map((e) => e[1]), [['a'], ['a']]);
        await r.once();
        assert.deepStrictEqual([cars(g, 19).length, g.spentAll, r.state.projects[0].wait], [0, 0, 'station wordt vergroot']);
        r.state.projects[0].hold = 1 + Date.now() - 1000;
        await r.once();
        assert.strictEqual(cars(g, 19).length, 0); // time is up, but the game still says small
        g.b[0].small_building = false;
        await r.once();
        assert.deepStrictEqual([cars(g, 19), g.b[0].level, g.people[1][0].car != null, r.state.projects.length], [[1], lv + 1, true, 0]);
        assert.deepStrictEqual(r.warns(), []);
    },
    async 'queued by another module: an extension being built'() {
        const g = new Game({ credits: 1e6, buildings: [{ id: 1, building_type: 11, extensions: [{ type_id: 8, caption: 'Bereden Brigade', available: false }] }] });
        const who = g.people[1].slice(0, 4);
        who.forEach((y) => { y.edu.police_horse = 1; });
        const r = play(g);
        r.feed({ inbox: JSON.stringify([{ q: 'a', b: 1, name: 'B1', vt: 73, need: 'x', value: 1, people: who.map((y) => y.pid) }]) });
        await r.once();
        assert.deepStrictEqual([cars(g, 73).length, r.state.projects[0].wait], [0, 'uitbreiding wordt gebouwd']);
        g.finish();
        await r.once();
        assert.deepStrictEqual([cars(g, 73), who.every((y) => y.car)], [[1], true]);
    },
    async 'refused extension: the next building gets it, not the same one again'() {
        const g = new Game({ buildings: [{ id: 2, building_type: 0, level: 3 }, { id: 3, building_type: 0, level: 3, latitude: 52.5 }], refuseExt: (b) => b.id === 2 });
        const r = play(g, { needs: { 'DA-SIG': need(9000, 8) } });
        for (let i = 0; i < 3; i++) await r.once();
        assert.strictEqual(g.requests.filter((x) => x.startsWith('POST /buildings/2/extension')).length <= 1, true);
        assert.strictEqual(g.b[1].extensions.length, 1);
    },
    async 'the buffer stays, and coins are never touched'() {
        const g = new Game({ credits: 130000, buildings: Array.from({ length: 12 }, (_, i) => ({ id: i + 2, building_type: 0, level: 2, latitude: 52 + i / 10 })) });
        const r = play(g, { needs: { Redvoertuig: need(9000, 100), Hulpverleningsvoertuig: need(9000, 100), Slangenwagen: need(5000, 60) } });
        for (let i = 0; i < 3; i++) await r.once();
        assert(g.credits >= 100000, `credits ${g.credits}`);
        assert(g.v.length >= 2);
        assert.deepStrictEqual(g.bad, []);
    },
    async 'reload in the middle of a purchase: not bought twice'() {
        const g = new Game({ buildings: [{ id: 2, building_type: 0, level: 5 }] });
        const real = g.fetch.bind(g);
        let cut = true;
        g.fetch = async (u, o) => { const res = await real(u, o); if (cut && /vehicle\/2\/18\/credits/.test(u)) { cut = false; throw new Error('line lost'); } return res; };
        const r = play(g, { needs: { Redvoertuig: need(5000, 8) } });
        await r.once();
        const again = play(g, { state: JSON.parse(JSON.stringify(r.state)) });
        await again.once();
        assert.strictEqual(cars(g, 18).length, 1);
        assert.strictEqual(again.state.projects.length, 0);
    },
    async 'big company: rounds stay short and never block for long'() {
        const kinds = [0, 0, 0, 5, 5, 3, 3, 11, 2, 25];
        const g = new Game({ credits: 6e7, buildings: Array.from({ length: 1065 }, (_, i) => ({ id: i + 2, building_type: i < 6 ? (i % 2 ? 4 : 8) : kinds[i % 10], small_building: i >= 6 && [0, 5].includes(kinds[i % 10]) && i % 3 === 0, level: 1,
            latitude: 51 + (i % 33) / 20, longitude: 4 + Math.floor(i / 33) / 12, personal_count: 60 })) });
        g.v = g.b.filter((b) => [0, 5, 3].includes(b.building_type)).map((b, i) => ({ id: i + 1, building_id: b.id, vehicle_type: { 0: 8, 5: 22, 3: 16 }[b.building_type] }));
        const names = Object.values(E.VT).slice(0, 80).map((v) => v[0]);
        const r = play(g, { needs: Object.fromEntries(names.map((n, i) => [n, need(3000 + i * 10, 60, [51 + (i % 9) / 5, 4 + (i % 7) / 3])])), cfg: { maxOpen: 120, fillSpots: true } });
        let worst = 0, last = performance.now(), on = true;
        (function beat() { const t = performance.now(); worst = Math.max(worst, t - last); last = t; if (on) setImmediate(beat); })();
        const took = [];
        for (let i = 0; i < 4; i++) { const t = performance.now(); await r.once(); took.push(Math.round(performance.now() - t)); }
        on = false;
        console.log(`     rounds ${took.join(', ')} ms; longest block ${worst.toFixed(0)} ms; ${g.requests.length} requests, ${r.state.total.vehicles} vehicles, ${r.state.total.exts} extensions, ${r.state.total.classes} classes, ${r.state.projects.length} open; at most ${g.most} requests at once`);
        const bad = [...new Set(r.warns())];
        assert.deepStrictEqual(bad, []);
        assert(r.state.total.vehicles > 20 && g.credits >= 100000);
        assert(g.b.every((b) => g.v.filter((v) => v.building_id === b.id).length <= g.parking(b)));
    },
    'speed: a 1 MB page, also one with a stray quote'() {
        const row = '<tr><td class="x"><a href="/vehicles/12" title="it\'s">RV 1</a></td><td><input type="checkbox" value="1"></td></tr>\n';
        for (const stray of ['', '<a title="open>', "<a href='x>"]) {
            const html = `<form action="/a/education">${stray}${row.repeat(9000)}</form>`, t = performance.now();
            E.scanBuilding(html); E.scanForm(html, /education$/); E.scanPeople(html, 'x');
            assert(performance.now() - t < 1500, `${stray}: ${performance.now() - t} ms`);
        }
    },
    async 'one new building per shortage a week, on a real post'() {
        const g = new Game({ credits: 9e6, buildings: [{ id: 2, building_type: 5 }], posts: [[52.05, 5.05, 'P', 'Bureau A'], [52.06, 5.05, 'P', 'Bureau B']] });
        const r = play(g, { needs: { 'Officier van Dienst - Politie': need(9000, 100) } });
        for (let i = 0; i < 4; i++) await r.once();
        assert.strictEqual(g.b.filter((b) => b.building_type === 11).length, 1);
    },
    async 'waiting for a classroom does not take the places of other projects'() {
        const g = new Game({ buildings: Array.from({ length: 8 }, (_, i) => ({ id: i + 2, building_type: 0, level: 3, latitude: 52 + i / 10 })) });
        const waiting = (n) => Array.from({ length: n }, (_, i) => ({ b: i + 2, name: 'B', vt: 11, need: 'Dienstbus Verkenningseenheid Brandweer', value: 1, at: Date.now(), next: Date.now() + DAY, wants: true }));
        const r = play(g, { needs: { Redvoertuig: need(9000, 20) }, cfg: { maxOpen: 3 }, state: { projects: waiting(4) } });
        await r.once();
        assert.strictEqual(r.state.projects.filter((p) => p.wants).length, 4, 'the waiting ones stay');
        assert(cars(g, 18).length > 0, 'and others are bought');
    },
    async 'a long classroom queue gets no new projects, other vehicles do'() {
        const g = new Game({ buildings: Array.from({ length: 50 }, (_, i) => ({ id: i + 2, building_type: 0, level: 3, latitude: 51 + i / 25 })) });
        const projects = Array.from({ length: 40 }, (_, i) => ({ b: i + 2, name: 'B', vt: 11, need: 'Dienstbus Verkenningseenheid Brandweer', value: 1, at: Date.now(), next: Date.now() + DAY, wants: true }));
        const r = play(g, { needs: { 'Dienstbus Verkenningseenheid Brandweer': need(9000, 200), 'Hoofdofficier van Dienst - Brandweer': need(9000, 200), Redvoertuig: need(5000, 20) }, state: { projects } });
        await r.once();
        assert.strictEqual(r.state.projects.length, 40);
        assert(cars(g, 18).length > 0);
    },
    async 'classrooms: another school is extended while one is building'() {
        const room = (id, available) => ({ caption: 'Extra klaslokaal', type_id: id, available, enabled: true });
        const run = async (second) => {
            const g = new Game({ credits: 9e6, posts: [[52.05, 5.05, 'F', 'Nieuw']], buildings: [{ id: 2, building_type: 0, level: 3 },
                { id: 4, building_type: 4, personal_count: 0, used: true, extensions: [room(0, false)] }, { id: 5, building_type: 4, personal_count: 0, used: true, extensions: second }] });
            const projects = [{ b: 2, name: 'B2', vt: 11, need: 'Dienstbus Verkenningseenheid Brandweer', value: 1, at: Date.now(), next: Date.now() + DAY, wants: true }];
            const r = play(g, { cfg: { doSchools: true }, state: { projects, waitClass: { 4: Date.now() - 3 * 3600000 } } });
            await r.once(); await r.once();
            return [g.b[1].extensions.length, g.b[2].extensions.length, g.b.length];
        };
        assert.deepStrictEqual(await run([]), [1, 1, 3], 'one more room, at the free school, once a day');
        assert.deepStrictEqual(await run([room(0, true), room(1, true), room(2, true)]), [1, 3, 3], 'all others full: wait, no new school');
    },
    async 'long fire queue: a new academy within 50 m of an own one, once'() {
        const room = (id, available) => ({ caption: 'Extra klaslokaal', type_id: id, available, enabled: true });
        const run = async (credits, queue) => {
            const g = new Game({ credits, buildings: [{ id: 4, building_type: 4, personal_count: 0, used: true, extensions: [room(0, true), room(1, true), room(2, false)] },
                ...Array.from({ length: 25 }, (_, i) => ({ id: i + 10, building_type: 0, level: 3, latitude: 52.2 + i / 50 }))] });
            const projects = Array.from({ length: queue }, (_, i) => ({ b: i + 10, name: 'B', vt: 11, need: 'Dienstbus Verkenningseenheid Brandweer', value: 1, at: Date.now(), next: Date.now() + DAY, wants: true }));
            const r = play(g, { needs: { Redvoertuig: need(9000, 20) }, cfg: { doSchools: true }, state: { projects, waitClass: { 4: Date.now() - 3 * 3600000 } } });
            for (let i = 0; i < 2; i++) await r.once();
            g.b.forEach((b) => { if (b.building_type === 4) b.used = true; });
            const spent = g.spentAll;
            for (let i = 0; i < 3; i++) await r.once();
            return { g, r, late: g.spentAll - spent, schools: g.b.filter((b) => b.building_type === 4) };
        };
        const a = await run(9e6, 25);
        assert.strictEqual(a.schools.length, 2);
        const d = E.km([a.schools[0].latitude, a.schools[0].longitude], [a.schools[1].latitude, a.schools[1].longitude]);
        assert(d > 0.02 && d <= 0.05, `${d} km`);
        assert.deepStrictEqual(a.r.warns(), []);
        assert.strictEqual((await run(9e6, 5)).schools.length, 1, 'a short queue waits for the room');
        const poor = await run(500000, 25);
        assert.strictEqual(poor.schools.length, 1);
        assert.strictEqual(poor.late, 0, 'saves for it instead of buying other things');
        // A reload right after the order: not a second one.
        const again = play(a.g, { cfg: { doSchools: true }, state: { ...JSON.parse(JSON.stringify(a.r.state)), newPost: {}, waitClass: { 4: Date.now() - 3 * 3600000 } } });
        a.g.b.forEach((b) => { b.used = true; if (b.building_type === 4) b.extensions = [room(0, true), room(1, true), room(2, false)]; });
        await again.once(); await again.once();
        assert.strictEqual(a.g.b.filter((b) => b.building_type === 4).length, 2);
    },
    async 'busy OvD-P shortage: the next headquarters after hours, not a week'() {
        const at = (h) => ({ 'Officier van Dienst - Politie': Date.now() - h * 3600000 });
        const run = async (hours, n) => {
            const g = new Game({ credits: 9e6, buildings: [{ id: 2, building_type: 11, personal_count: 9 }], vehicles: [{ building_id: 2, vehicle_type: 35 }, { building_id: 2, vehicle_type: 35 }],
                posts: Array.from({ length: 9 }, (_, i) => [52.05 + i / 50, 5.05, 'P', `Bureau ${i}`]) });
            const r = play(g, { needs: { 'Officier van Dienst - Politie': need(9000, n) }, state: { projects: [], newPost: at(hours) } });
            for (let i = 0; i < 3; i++) await r.once();
            assert.deepStrictEqual(r.warns(), []);
            return g.b.length;
        };
        assert.strictEqual(await run(8, 200), 2, 'one, and then hours again');
        assert.strictEqual(await run(2, 200), 1);
        assert.strictEqual(await run(8, 10), 1, 'a small shortage: not yet');
    },
    async 'a headquarters is saved for: smaller shortages do not eat the money'() {
        const g = new Game({ credits: 300000, buildings: [{ id: 2, building_type: 11, personal_count: 9 }, ...Array.from({ length: 9 }, (_, i) => ({ id: i + 10, building_type: 0, level: 3, latitude: 52 + i / 10 }))],
            vehicles: [{ building_id: 2, vehicle_type: 35 }, { building_id: 2, vehicle_type: 35 }], posts: [[52.05, 5.05, 'P', 'Bureau']] });
        const r = play(g, { needs: { 'Officier van Dienst - Politie': need(9000, 200), Redvoertuig: need(500, 20) }, cfg: { doExtensions: false } });
        await r.once(); await r.once();
        assert.strictEqual(g.spentAll, 0);
        g.credits += 400000;
        await r.once();
        assert.strictEqual(g.b.filter((b) => b.building_type === 11).length, 2);
    },
    async 'police helicopter: a station at a police post, one a week'() {
        const g = new Game({ credits: 9e6, buildings: [{ id: 2, building_type: 9 }], vehicles: [{ building_id: 2, vehicle_type: 28 }], posts: [[52.05, 5.05, 'P', 'Bureau A'], [52.1, 5.05, 'P', 'Bureau B']] });
        const r = play(g, { needs: { Politiehelikopter: need(9000, 200) } });
        for (let i = 0; i < 3; i++) await r.once();
        assert.deepStrictEqual(g.b.slice(1).map((b) => [b.building_type, b.caption]), [[9, 'Politiehelikopter Bureau A']]);
        assert.deepStrictEqual(r.warns(), []);
    },
    async 'police helicopter: crew trained at the police academy, then bought'() {
        const g = new Game({ credits: 9e6, buildings: [{ id: 2, building_type: 9 }, { id: 4, building_type: 8, personal_count: 0 }] });
        const r = play(g, { needs: { Politiehelikopter: need(9000, 20) } });
        await r.once();
        assert.deepStrictEqual(g.classes.map((c) => c.key), ['police_heli']);
        g.finish(); r.later();
        await r.once();
        assert.deepStrictEqual(cars(g, 28), [2]);
    },
    async 'team schools are read again after three minutes'() {
        const g = new Game({ buildings: [{ id: 2, building_type: 0, level: 3 }] });
        const projects = [{ b: 2, name: 'B2', vt: 11, need: 'Dienstbus Verkenningseenheid Brandweer', value: 1, at: Date.now(), next: Date.now() + DAY, wants: true }];
        const r = play(g, { state: { projects } }), real = Date.now;
        const reads = () => g.requests.filter((x) => x === '/api/alliance_buildings').length;
        try {
            await r.once(); await r.once();
            assert.strictEqual(reads(), 1);
            Date.now = () => real() + 3.1 * 60000;
            await r.once();
            assert.strictEqual(reads(), 2);
        } finally { Date.now = real; }
    },
    async 'growth: free posts far enough from the own ones'() {
        const g = new Game({ credits: 9e6, buildings: [{ id: 2, building_type: 0 }], posts: [[52.01, 5, 'F', 'Dichtbij'], [52.05, 5, 'F', 'Noord'], [52.1, 5, 'F', 'Verder'], [52, 5.0001, 'F', 'Zelf']] });
        const r = play(g, { cfg: { doGrow: true } });
        await r.once();
        assert.deepStrictEqual(g.b.slice(1).map((b) => b.caption), ['Noord', 'Verder']);
    },
    async 'too many requests: stops at once and says so'() {
        const g = new Game({ buildings: [{ id: 2, building_type: 0 }] });
        g.status = 429;
        const r = play(g);
        await r.run();
        assert.strictEqual(r.events.filter((e) => e[0] === 'halt').length, 1);
        assert(g.requests.length <= 3);
    },
    async 'also runs as the source text a worker gets'() {
        const src = fs.readFileSync(path.join(__dirname, '../src/modules/auto-expand-2.js'), 'utf8');
        const make = src.slice(src.indexOf('const make = ') + 13, src.indexOf('\n    };\n\n    MKS.module(') + 6);
        const said = [];
        const self = { postMessage: (m) => said.push(m), setTimeout, clearTimeout };
        new Function('self', `(${make})().workerMain(self);`)(self);
        assert.deepStrictEqual(said, [['ready']]);
        const g = new Game({ buildings: [{ id: 2, building_type: 0, level: 2 }] });
        self.fetch = (u, o) => g.fetch(u, o);
        self.onmessage({ data: ['start', { base: 'https://game.test', token: 'tok', dataBase: 'https://game.test/tiles/', cfg: { ...defaults, ...off }, state: {}, needs: JSON.stringify({ types: { Redvoertuig: need(5000) } }) }] });
        for (let i = 0; i < 100 && !g.v.length; i++) await new Promise((go) => { setTimeout(go, 20); });
        self.onmessage({ data: ['stop'] });
        assert.strictEqual(cars(g, 18).length, 1);
    },
    'speed: 1,100 buildings and 60 shortages'() {
        const rnd = ((s) => () => (s = (s * 16807) % 2147483647) / 2147483647)(7);
        const kinds = [0, 0, 0, 5, 5, 3, 3, 11, 2, 25];
        const sites = Array.from({ length: 1100 }, (_, i) => E.site({ id: i, building_type: kinds[i % 10], small_building: i % 3 === 0, latitude: 51 + rnd() * 2, longitude: 4 + rnd() * 3, level: i % 5, personal_count: 100, extensions: [] }, i % 2 ? [8] : [8, 18]));
        const names = Object.values(E.VT).slice(20, 80).map((v) => v[0]);
        const types = Object.fromEntries(names.map((n) => [n, { missions: 200, pos: Array.from({ length: 200 }, (_, i) => [51 + rnd() * 2, 4 + rnd() * 3, Date.now() - i * 300000, 5000]) }]));
        const t = process.hrtime.bigint();
        const { wishes } = E.readWishes({ needs: { types }, drives: [], cfg: defaults, now: Date.now() });
        const plan = E.planNeeds({ sites, wishes, cfg: defaults, money: 5e7 });
        const ms = Number(process.hrtime.bigint() - t) / 1e6;
        assert.strictEqual(plan.picks.length, 40);
        assert.strictEqual(new Set(plan.picks.map((p) => p.b)).size, 40);
        console.log(`     planned in ${ms.toFixed(0)} ms`);
        assert(ms < 2000);
    },
};

module.exports = { Game, need, defaults, off, E };
if (require.main === module) (async () => {
    let failed = 0;
    for (const [name, fn] of Object.entries(tests)) {
        try { await fn(); console.log(`ok   ${name}`); } catch (e) { failed++; console.log(`FAIL ${name}\n${e.stack}`); }
    }
    console.log(failed ? `${failed} failed` : `all ${Object.keys(tests).length} passed`);
    process.exit(failed ? 1 : 0);
})();
