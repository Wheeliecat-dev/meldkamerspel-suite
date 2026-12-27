// Tests for Specialisten zonder voertuig:  node tools/idle-specialists.test.js
const fs = require('fs');
const path = require('path');
const assert = require('assert');

const defs = {};
for (const f of ['auto-expand-2', 'idle-specialists']) {
    new Function('MKS', fs.readFileSync(path.join(__dirname, `../src/modules/${f}.js`), 'utf8'))({ module: (d) => { defs[d.id] = d; } });
}
const E = defs['auto-expand-2'].engine, S = defs['idle-specialists'].engine;
const VEB = 11, HOVD = 19, AGS = 24, OVDP = 35, HELI = 28;
let pid = 1;
const folk = (n, ...keys) => Array.from({ length: n }, () => [String(pid++), keys]);
const fire = (id, x = {}) => ({ id, caption: `B${id}`, building_type: 0, small_building: false, level: 5, latitude: 52 + id / 10, longitude: 5, personal_count: 40, extensions: [], ...x });
const wish = (name, vt, credits, perDay = 80) => ({ name, vts: [vt], credits, perDay, pos: [] });
const plan = (x) => S.makePlan({ E, vehicles: [], ...x });
const row = (p, attrs, last = '') => `<tr><td><input type="checkbox" value="${p}" class="schooling_checkbox" ${attrs}></td><td>Naam</td><td>\n</td><td>${last}</td></tr>`;

const tests = {
    'the page: only trained people on no vehicle'() {
        const html = row(1, 'gw_messtechnik="true" elw2="false"') + row(2, 'gw_messtechnik="false"') + row(3, 'elw2="true"', '<a href="/vehicles/9">wagen</a>') + row(4, 'elw2="true" disabled="disabled"') + row(5, 'elw2="true" ovd_p="true"');
        assert.deepStrictEqual(S.scanFree(html), [['1', ['gw_messtechnik']], ['5', ['elw2', 'ovd_p']]]);
    },
    'a vehicle without crew goes first, and costs nothing'() {
        const r = plan({ buildings: [fire(1)], vehicles: [{ id: 7, building_id: 1, vehicle_type: HOVD, assigned_personnel_count: null }], people: { 1: folk(1, 'elw2') }, wishes: [wish('HOvD', HOVD, 1e6)] });
        assert.deepStrictEqual([r.crew.map((x) => x.car), r.buy.length], [['7'], 0]);
    },
    'a crewed vehicle is left alone, spare people get a new one'() {
        const r = plan({ buildings: [fire(1)], vehicles: [{ id: 7, building_id: 1, vehicle_type: HOVD, assigned_personnel_count: 1 }], people: { 1: folk(1, 'elw2') }, wishes: [wish('HOvD', HOVD, 1e6)] });
        assert.deepStrictEqual([r.crew.length, r.buy.map((x) => [x.b, x.vt, x.cost, x.pids.length])], [0, [[1, HOVD, 25500, 1]]]);
    },
    'nobody is used twice, the least versatile goes first'() {
        const both = folk(1, 'elw2', 'gw_gefahrgut'), one = folk(1, 'elw2');
        const r = plan({ buildings: [fire(1)], people: { 1: [...both, ...one] }, wishes: [wish('HOvD', HOVD, 1.5e6), wish('AGS', AGS, 1e6)] });
        assert.deepStrictEqual(r.buy.map((x) => [x.vt, x.pids]), [[HOVD, [one[0][0]]], [AGS, [both[0][0]]]]);
    },
    'people the builder already picked are left alone'() {
        const p = folk(1, 'elw2');
        assert.strictEqual(plan({ buildings: [fire(1)], people: { 1: p }, reserved: new Set([p[0][0]]), wishes: [wish('HOvD', HOVD, 1e6)] }).buy.length, 0);
    },
    'a building the builder works in is left alone'() {
        assert.strictEqual(plan({ buildings: [fire(1)], people: { 1: folk(2, 'elw2') }, taken: new Set([1]), wishes: [wish('HOvD', HOVD, 1e6)] }).buy.length, 0);
    },
    'no shortage, no purchase; helicopters never'() {
        const r = plan({ buildings: [fire(1)], people: { 1: folk(3, 'elw2') } });
        assert.deepStrictEqual([r.buy.length, r.spare], [0, { elw2: 3 }]);
        assert.strictEqual(plan({ buildings: [fire(1)], people: { 1: folk(3, 'polizeihubschrauber') }, wishes: [wish('Heli', HELI, 1e6)] }).buy.length, 0);
    },
    'never more than the places there are'() {
        const b = fire(1), max = E.site(b, []).open;
        const r = plan({ buildings: [b], people: { 1: folk(max + 5, 'elw2') }, wishes: [wish('HOvD', HOVD, 1e6, 1000)] });
        assert.strictEqual(r.buy.length, max);
        assert.deepStrictEqual([r.later.length, r.later[0].act, r.spare.elw2], [1, 'level', 5]);
    },
    'no room: a level comes along with the vehicle, up to the highest price'() {
        const b = fire(1, { level: 0 }), full = Array.from({ length: E.site(b, []).open }, (_, i) => ({ id: i + 1, building_id: 1, vehicle_type: 0, assigned_personnel_count: 9 }));
        const x = { buildings: [b], vehicles: full, people: { 1: folk(3, 'elw2') }, wishes: [wish('HOvD', HOVD, 1e6)] };
        assert.deepStrictEqual(plan({ ...x, maxPlace: 50000 }).places.map((p) => [p.act, p.place, p.cost]), [['level', 10000, 35500], ['level', 50000, 75500]]);
        assert.strictEqual(plan(x).places.length, 0);
        assert.strictEqual(plan({ ...x, maxPlace: 50000, refused: (id, what) => id === 1 && what === 'level' }).places.length, 0);
    },
    'no extension: only that is bought, one at a time, and what is being built counts'() {
        const horse = 73, x = { people: { 1: folk(8, 'police_horse') }, wishes: [wish('Paarden', horse, 1e6)], maxPlace: 250000 };
        const b = { ...fire(1), building_type: 11 };
        const r = plan({ ...x, buildings: [b] });
        assert.deepStrictEqual(r.places.map((p) => [p.act, p.ext, p.cost, p.pids.length]), [['ext', 8, 100000, 4]]);
        const w = plan({ ...x, buildings: [{ ...b, extensions: [{ type_id: 8, caption: 'Bereden Brigade', available: false }] }] });
        assert.deepStrictEqual([w.places.length, w.buy.length, w.waiting.length > 0], [0, 0, true]);
        const on = plan({ ...x, buildings: [{ ...b, extensions: [{ type_id: 8, caption: 'Bereden Brigade', available: true }] }] });
        assert(on.buy.length > 0);
    },
    'a full small station at its last level is made a full one, a few at a time'() {
        const small = (id) => fire(id, { small_building: true, level: E.BUILDING[17].lv.length });
        const cars = (id) => Array.from({ length: E.site(small(id), []).open }, (_, i) => ({ id: id * 100 + i, building_id: id, vehicle_type: 0, assigned_personnel_count: 9 }));
        const x = { buildings: [small(1), small(2)], vehicles: [...cars(1), ...cars(2)], people: { 1: folk(2, 'elw2'), 2: folk(1, 'elw2') }, wishes: [wish('HOvD', HOVD, 1e6)], maxPlace: 250000 };
        assert.deepStrictEqual(plan({ ...x, maxUpgrade: 3 }).places.map((p) => [p.act, p.cost]), [['upgrade', 700000], ['upgrade', 700000]]);
        assert.strictEqual(plan({ ...x, maxUpgrade: 1 }).places.length, 1);
        const off = plan(x);
        assert.deepStrictEqual([off.places.length, off.later[0].act], [0, 'upgrade']);
    },
    'what is in the queue counts for the limit'() {
        const x = { buildings: [fire(1), fire(2)], people: { 1: folk(1, 'elw2') }, wishes: [wish('HOvD', HOVD, 1e6)], maxPerType: 1 };
        assert.strictEqual(plan(x).buy.length, 1);
        assert.strictEqual(plan({ ...x, queued: [{ b: 2, need: 'HOvD', vt: HOVD }] }).buy.length, 0);
    },
    'a limit per shortage'() {
        const x = { buildings: [fire(1, { level: 19 })], people: { 1: folk(15, 'elw2') } };
        assert.strictEqual(plan({ ...x, wishes: [wish('HOvD', HOVD, 1e6, 1000)], maxPerType: 3 }).buy.length, 3);
        assert.strictEqual(plan({ ...x, wishes: [wish('HOvD', HOVD, 1e6, 10)] }).buy.length, 2);
    },
    'spread: farthest from the one that is there first'() {
        const r = plan({ buildings: [fire(1), fire(2), fire(9)], vehicles: [{ id: 7, building_id: 1, vehicle_type: HOVD, assigned_personnel_count: 1 }],
            people: { 1: folk(1, 'elw2'), 2: folk(1, 'elw2'), 9: folk(1, 'elw2') }, wishes: [wish('HOvD', HOVD, 1e6)] });
        assert.deepStrictEqual(r.buy.map((x) => x.b), [9, 2, 1]);
    },
    'a type of another building is not offered there'() {
        assert.strictEqual(plan({ buildings: [fire(1)], people: { 1: folk(2, 'ovd_p') }, wishes: [wish('OvD-P', OVDP, 1e6)] }).buy.length, 0);
    },
    'the training of every offered type is known'() {
        assert.deepStrictEqual([VEB, HOVD, AGS, OVDP].map((vt) => [S.trainingKey(E, vt), S.crewNeed(E, vt)]), [['gw_messtechnik', 1], ['elw2', 1], ['gw_gefahrgut', 1], ['ovd_p', 1]]);
        const none = Object.entries(E.VT).filter(([vt, v]) => v[4] && v[5] === 'all' && v[2] > 0 && !S.trainingKey(E, Number(vt))).map(([, v]) => v[4]);
        assert.deepStrictEqual(none, []);
    },
};
let bad = 0;
for (const [name, fn] of Object.entries(tests)) {
    try { fn(); console.log(`ok   ${name}`); } catch (e) { bad++; console.log(`FAIL ${name}\n     ${e.message.split('\n').slice(0, 14).join('\n     ')}`); }
}
process.exitCode = bad ? 1 : 0;
