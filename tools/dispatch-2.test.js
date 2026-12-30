// Tests for the planner of Automatisch alarmeren 2.0:  node tools/dispatch-2.test.js
const fs = require('fs');
const path = require('path');
const assert = require('assert');

let def;
new Function('MKS', fs.readFileSync(path.join(__dirname, '../src/modules/auto-dispatch-2.js'), 'utf8'))({ module: (d) => { def = d; } });
const E = def.engine;
const HOME = [52, 5];
let nextId = 1;
const car = (type, n = 1, x = {}) => Array.from({ length: n }, () => ({ id: String(nextId++), type: String(type), pos: HOME, building: 1, free: true, out: false, ...x }));
const mission = (id, credits, need, x = {}) => ({ id, name: id, pos: [52.02, 5], credits, need, optional: {}, ...x });
const sent = (r) => r.sends.map((s) => s.m.id);
const tests = {
    'red text: vehicles, water and personnel'() {
        const r = E.missingNeed({ type: '1', missing: 'Missende voertuigen: 1 Hoofd Officier van Dienst, 2 Hulpverleningsvoertuigen, 1 Noodhulpeenheid We missen: 11200 L. water Missende personeel: 3x Verzorger' });
        assert.deepStrictEqual(r.need, { elw2: 1, rw: 2, fustw: 1, wasser_amount: 11200, care_service: 2 });
        assert.deepStrictEqual(r.unknown, []);
    },
    'red text: arrestants alone ask for no vehicle'() {
        const r = E.missingNeed({ type: '1', missing: 'Arrestanten moeten vervoerd worden.' });
        assert.deepStrictEqual([r.need, r.unknown, r.prisoners], [{}, [], true]);
    },
    'red text: names with commas, pumps, patients'() {
        const r = E.missingNeed({ type: '1', missing: 'Missende voertuigen: 1 DB-PC-LOG, 2 SB-BA, SB-IB of AS We missen: 2 Waterpompen', patientText: 'We benodigen: MMT-Arts, OvD-G We benodigen: Ambulance' });
        assert.deepStrictEqual(r.need, { 'vt:124': 1, industrial_response_engine: 2, fire: 2, rtw: 1, nef: 1, kdow_orgl: 1 });
    },
    'driving vehicles are taken off, one place each'() {
        assert.deepStrictEqual(E.subtractDriving({ fire: 2, rw: 1, wasser_amount: 5000 }, ['1', '4']), { fire: 1, wasser_amount: 3000 });
        assert.deepStrictEqual(E.subtractDriving({ bike_police: 1, fustw: 1 }, ['60', '22']), {});
    },
    'nearest vehicle, all or nothing'() {
        const far = car(1, 1, { pos: [52.1, 5] }), near = car(1);
        const r = E.plan({ missions: [mission('a', 1000, { fire: 1 }), mission('b', 5000, { fire: 1, elw3: 1 })], vehicles: [...far, ...near] });
        assert.deepStrictEqual(sent(r), ['a']);
        assert.deepStrictEqual(r.sends[0].ids, [near[0].id]);
        assert.deepStrictEqual(r.blocked[0].short, { elw3: 1 });
    },
    "a teammate's mission: after the own ones, complete or not at all, then topped up"() {
        const team = (id, credits, need, x = {}) => mission(id, credits, need, { team: true, ...x });
        const own = E.plan({ missions: [team('t', 50000, { fire: 1 }), mission('own', 500, { fire: 1 })], vehicles: car(1) });
        assert.deepStrictEqual(sent(own), ['own']);
        const both = E.plan({ missions: [team('t', 50000, { fire: 2 }), mission('own', 500, { fire: 1 })], vehicles: car(1, 3) });
        assert.deepStrictEqual(sent(both), ['own', 't']);
        assert.deepStrictEqual(sent(E.plan({ missions: [team('t', 50000, { fire: 2 })], vehicles: car(1) })), []);
        assert.deepStrictEqual(sent(E.plan({ missions: [team('t', 50000, { fire: 2 }, { topUp: true })], vehicles: car(1) })), ['t']);
        // Its needs do not make a vehicle scarce for the own missions.
        const calm = E.plan({ missions: [team('t', 900, { gwmesstechnik: 9 }), mission('own', 500, { fire: 1, gwmesstechnik: 1 }, { optional: { gwmesstechnik: 10 } })], vehicles: [...car(1), ...car(11, 2)] });
        assert.deepStrictEqual([sent(calm), calm.sends[0].dropped], [['own'], []]);
    },
    'big mission: 50 ambulances and an OvD-G go ahead when an NHT is missing'() {
        const want = E.fullNeed({ type: '1275', patients: 0 }, { n: { fire: 3, 'vt:100': 2 }, p: 150 });
        assert.strictEqual(E.bigMission(want, 150, 50), true);
        assert.strictEqual(want.need.rtw, 50);
        const big = (x) => mission('big', 17970, { ...want.need, kdow_orgl: 1 }, { big: true, ...x });
        const fleet = [...car(16, 80), ...car(38, 2), ...car(1, 5)];
        const r = E.plan({ missions: [big()], vehicles: fleet, holds: new Map([['big', 1]]), cfg: { gatherMin: 30 } });
        const kinds = {};
        r.sends[0].picks.forEach((p) => { kinds[p.key] = (kinds[p.key] || 0) + 1; });
        assert.deepStrictEqual(kinds, { kdow_orgl: 1, rtw: 50 });
        assert.deepStrictEqual([r.sends[0].ahead, r.sends[0].dropped.sort(), r.kept.length, r.blocked[0].short], [true, ['fire', 'vt:100'], 0, { 'vt:100': 2 }]);
        // No OvD-G free: the ambulances do not wait for it. Too few ambulances: they do wait.
        assert.strictEqual(E.plan({ missions: [big()], vehicles: car(16, 30) }).sends[0].ids.length, 30);
        assert.strictEqual(E.plan({ missions: [big()], vehicles: car(16, 9) }).sends.length, 0);
        // Everything there: all of it goes at once. A small mission still waits for all.
        const full = E.plan({ missions: [big()], vehicles: [...fleet, ...car(100, 2)] });
        assert.deepStrictEqual([full.sends[0].ahead, full.sends[0].ids.length], [false, 56]);
        assert.strictEqual(E.plan({ missions: [mission('small', 900, { rtw: 2, 'vt:100': 1 })], vehicles: car(16, 9) }).sends.length, 0);
        // Vehicles taken for it are not given to the next mission as well.
        const two = E.plan({ missions: [big(), big({ id: 'b2', name: 'b2' })], vehicles: car(16, 80) });
        const ids = two.sends.flatMap((s) => s.ids);
        assert.deepStrictEqual([ids.length, new Set(ids).size], [80, 80]);
    },
    'big mission: never more than 50 ambulances there at once'() {
        const left = (n) => { const w = { need: { rtw: 100, fire: 1 } }; E.bigMission(w, 150, 50, Array(n).fill('16')); return w.need; };
        assert.deepStrictEqual([left(0), left(30), left(50)], [{ rtw: 50, fire: 1 }, { rtw: 20, fire: 1 }, { fire: 1 }]);
        const small = { need: { rtw: 8 } };
        assert.deepStrictEqual([E.bigMission(small, 8, 50), small.need.rtw, E.bigMission({ need: { rtw: 99 } }, 99, 0)], [false, 8, false]);
    },
    'no vehicle goes twice'() {
        const r = E.plan({ missions: Array.from({ length: 9 }, (_, i) => mission(`m${i}`, 1000 + i, { fire: 2, wasser_amount: 5000 })), vehicles: car(1, 20) });
        const ids = r.sends.flatMap((s) => s.ids);
        assert.strictEqual(new Set(ids).size, ids.length);
        assert.strictEqual(r.sends.length, 6); // 3 each for the water
    },
    'scarce units go where they earn most per vehicle'() {
        const r = E.plan({ missions: [mission('big', 20000, { gwmesstechnik: 4 }), ...[1, 2, 3, 4].map((i) => mission(`s${i}`, 9000, { gwmesstechnik: 1 }))], vehicles: car(11, 4) });
        assert.deepStrictEqual(sent(r).sort(), ['s1', 's2', 's3', 's4']);
    },
    'a scarce unit that is only sometimes needed stays home'() {
        const m = mission('a', 7000, { fire: 1, gwmesstechnik: 1 }, { optional: { gwmesstechnik: 10 } });
        const r = E.plan({ missions: [m], vehicles: car(1) });
        assert.deepStrictEqual([sent(r), r.sends[0].dropped], [['a'], ['gwmesstechnik']]);
        const often = E.plan({ missions: [{ ...m, optional: { gwmesstechnik: 80 } }], vehicles: car(1) });
        assert.deepStrictEqual(sent(often), []);
    },
    'keeps scarce units when the rest is nearly back, not for ever'() {
        const vehicles = [...car(11, 2), ...car(11, 20, { free: false, out: true })];
        const missions = [mission('big', 60000, { gwmesstechnik: 3 }), mission('small', 2000, { gwmesstechnik: 1 })];
        const holds = new Map();
        const now = Date.now(), cfg = { gatherMin: 12 };
        assert.deepStrictEqual(sent(E.plan({ missions, vehicles, holds, now, cfg })), []);
        assert.deepStrictEqual(sent(E.plan({ missions, vehicles, holds, now: now + 25 * 60000, cfg })), ['small']);
        assert.deepStrictEqual(sent(E.plan({ missions, vehicles })), ['small']); // off by default
        const none = [...car(11, 2), ...car(11, 1, { free: false, out: true })];
        assert.deepStrictEqual(sent(E.plan({ missions, vehicles: none, cfg })), ['small']);
    },
    'a red mission takes what there is'() {
        const r = E.plan({ missions: [mission('a', 7000, { rw: 2, elw2: 1 }, { topUp: true })], vehicles: car(4, 1) });
        assert.strictEqual(r.sends[0].ids.length, 1);
        assert.deepStrictEqual(r.sends[0].short, { rw: 1, elw2: 1 });
    },
    'a trailer needs a free truck in its own building'() {
        const boat = car(67)[0], truck = car(65)[0], other = car(65, 1, { building: 2 })[0];
        const m = [mission('a', 3000, { boot: 1 })];
        assert.deepStrictEqual(sent(E.plan({ missions: m, vehicles: [boat, other] })), []);
        const r = E.plan({ missions: m, vehicles: [boat, truck] });
        assert.deepStrictEqual([r.sends[0].ids, r.sends[0].trucks], [[boat.id], [truck.id]]);
        assert.deepStrictEqual(sent(E.plan({ missions: [...m, mission('b', 3000, { gw_wasserrettung: 1 })], vehicles: [boat, truck] })).length, 1);
    },
    'distance limit grows with the credits, helicopters go further'() {
        const pos = [52.4, 5]; // about 71 km
        const v = (t) => car(t, 1, { pos: [52.42, 5] });
        assert.deepStrictEqual(sent(E.plan({ missions: [mission('a', 1000, { elw2: 1 })], vehicles: v(19) })), []);
        assert.deepStrictEqual(sent(E.plan({ missions: [mission('a', 12000, { elw2: 1 })], vehicles: v(19) })), ['a']);
        assert.deepStrictEqual(sent(E.plan({ missions: [mission('a', 1000, { polizeihubschrauber: 1 }, { pos })], vehicles: v(28) })), ['a']);
    },
    'patients, MICU and towing'() {
        const c = E.compactMission({ requirements: { police_cars: 1 }, additional: { possible_patient: 4, possible_patient_min: 1 }, chances: { police_cars: 100 } });
        assert.deepStrictEqual(E.fullNeed({ type: '9', patients: 3 }, c).need, { fustw: 1, rtw: 3 });
        assert.deepStrictEqual(E.fullNeed({ type: '1103', patients: 1 }, { n: {} }).need, { 'vt:103': 1 });
        const tow = E.compactMission({ requirements: {}, additional: { possible_crashed_car_max: 2 } });
        assert.strictEqual(E.plan({ missions: [mission('t', 500, tow.n)], vehicles: car(104, 3) }).sends[0].ids.length, 1);
    },
    'water comes from fire trucks and tankers, wildfire needs have names'() {
        assert.deepStrictEqual(['8', '34', '68', '130', '131'].map((x) => E.can(x, 'wasser_amount')), [2000, 15000, 10000, 3000, 20000]);
        assert.strictEqual(E.plan({ missions: [mission('a', 5000, { wasser_amount: 17000 })], vehicles: [...car(8), ...car(34)] }).sends[0].ids.length, 2);
        assert.ok(E.can('8', 'brush_truck') && !E.can('1', 'brush_truck'));
        assert.ok(['brush_truck', 'wildfire_equipment'].every((k) => E.caption(k) !== k));
    },
    'cells are read from the script in the page'() {
        const r = E.cellData(`addEventListener("load", function () {
            let vd_erb = {"id":13023113,"prisoners_max":1};
            vd_erb.href_perfix = "/vehicles/13023113/gefangener/-1";
            erb_prisons.push({"id":1,"name":"A (x)","mission_prisoners_count":1,"free_cells":"10","caption":"A (Vrije cellen: 10, afstand: 1,6 km)"});
            erb_alliance_prisons.push({"id":2,"name":"B","mission_prisoners_count":1,"free_cells":"8","caption":"B(Vrije cellen: 8, afstand: 18,23 km, Afdrachtpercentage: 0%)"});`);
        assert.deepStrictEqual([r.cells.map((c) => c.id), r.cars, r.waiting], [[1, 2], [{ id: '13023113', max: 1, href: '/vehicles/13023113/gefangener/-1' }], 1]);
        assert.deepStrictEqual(E.cellData('nothing here'), { cells: [], cars: [], waiting: Infinity });
    },
    'a waiting mission counts once per shortage, also with hundreds waiting'() {
        const needs = { types: {}, other: {} };
        for (let pass = 0; pass < 5; pass++) for (let i = 0; i < 400; i++) E.countNeed(needs, 'short', 'X', 1, { id: String(i), name: 'm', credits: 10, pos: [i, 5] }, pass);
        assert.deepStrictEqual([needs.types.X.missions, needs.types.X.short, needs.types.X.credits, needs.types.X.pos.length], [400, 400, 4000, 200]);
        const old = { types: { Y: { missions: 5000, short: 4000, far: 1000, units: 5000, ids: Array(100).fill('1'), credits: 9e9, pos: [[1, 2, 10, 50], [3, 4, 11, 60], [1, 2, 12, 50]] } }, other: {} };
        assert.strictEqual(E.repairNeeds(old), true);
        const y = old.types.Y;
        assert.deepStrictEqual([y.missions, y.short, y.far, y.credits, y.pos.map((p) => p[2])], [100, 80, 20, 110, [11, 12]]);
        assert.strictEqual(E.repairNeeds(old), false);
    },
    'every requirement in the game data is known'() {
        const file = path.join(__dirname, '../research/missions.json');
        if (!fs.existsSync(file)) return;
        const unknown = {}, noVehicle = new Set();
        for (const m of JSON.parse(fs.readFileSync(file, 'utf8'))) {
            const c = E.compactMission(m);
            (c.u || []).forEach((u) => { unknown[u] = (unknown[u] || 0) + 1; });
            for (const k of Object.keys(c.n)) if (!Array.from({ length: 160 }, (_, t) => t).some((t) => E.can(t, k))) noVehicle.add(k);
        }
        assert.deepStrictEqual(unknown, {});
        assert.deepStrictEqual([...noVehicle], ['bomb_disposal_robot']); // type id not seen yet; learned from a mission window
    },
};
let bad = 0;
for (const [name, fn] of Object.entries(tests)) {
    try { fn(); console.log(`ok   ${name}`); } catch (e) { bad++; console.log(`FAIL ${name}\n     ${e.message.split('\n').slice(0, 14).join('\n     ')}`); }
}
process.exitCode = bad ? 1 : 0;
