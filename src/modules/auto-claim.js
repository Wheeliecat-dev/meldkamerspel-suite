MKS.module({
    id: 'auto-claim',
    name: 'Automatisch beloningen ophalen',
    icon: '🎁',
    category: 'auto',
    description: 'Haalt vanzelf je dagelijkse loginbeloning op, opent het vakje van vandaag in de evenementenkalender (zoals de adventkalender) '
        + 'en claimt voltooide taken en evenementen. Pakt ook het voorwerp naast de naam van een inzet (kerstman, snoepje, vuurwerk...) zodra je die inzet opent. Kijkt bij het openen van het spel, zodra het spel een nieuwe beloning meldt, en daarna af en toe. '
        + 'Koopt niets en geeft nooit coins uit.',
    at: 'ready',
    frames: 'all',
    pages: /^\/$|^\/missions\/\d+\/?$/,
    pageNote: 'Werkt op de kaartpagina en in het inzetvenster. Laat het spel open staan.',
    live: true,
    warning: 'Deze module <b>claimt beloningen voor je</b> zonder te vragen. Het spel staat automatiseren niet toe; gebruik is op eigen risico.',
    confirmOn: 'Automatisch beloningen ophalen claimt vanzelf je loginbeloning, kalendervakje, voltooide taken en voorwerpen bij inzetten. Het spel staat automatiseren niet toe; gebruik is op eigen risico.\n\nAanzetten?',
    settings: [
        { key: 'daily', label: 'Dagelijkse loginbeloning', type: 'bool', default: true },
        { key: 'calendar', label: 'Evenementenkalender', type: 'bool', default: true,
            help: 'Opent alleen het groene vakje van vandaag, een keer per dag.' },
        { key: 'tasks', label: 'Taken en evenementen', type: 'bool', default: true,
            help: 'Claimt alles wat voltooid is op de pagina Taken en evenementen.' },
        { key: 'found', label: 'Voorwerpen bij inzetten', type: 'bool', default: true,
            help: 'Pakt het evenementvoorwerp naast de naam van een inzet als je die opent. Automatisch alarmeren doet dit zelf al bij elke inzet die het bekijkt.' },
        { key: 'checkMin', label: 'Kijken elke', type: 'number', default: 30, min: 5, max: 720, step: 5, unit: 'min' },
    ],

    run(ctx) {
        const LAST = 'mks.autoClaim.lastCheck';
        const CAL = 'mks.autoClaim.calendarDone';
        const LOG = 'mks.autoClaim.log';
        const MIN_GAP = 60 * 1000; // between checks started by a signal from the game
        const MAX_ROUNDS = 5; // claiming a task can unlock the next one
        const clean = (s) => String(s || '').replace(/\s+/g, ' ').trim();
        const loadLog = () => { try { return JSON.parse(GM_getValue(LOG, '[]')) || []; } catch (e) { return []; } };
        const note = (text) => GM_setValue(LOG, JSON.stringify([{ at: Date.now(), text }, ...loadLog()].slice(0, 100)));

        /* ---- Mission window: the event item next to the mission name -------------- */
        // Santa, candy, firework...: always #easter-egg-link, only the picture changes.
        // Same POST as the game's own click handler; the link's href only answers GET.
        async function claimFound(id) {
            const link = document.getElementById('easter-egg-link');
            if (!link || !ctx.cfg.found || await MKS.remoteStop()) return;
            const token = document.querySelector('meta[name="csrf-token"]')?.content || '';
            const r = await fetch(`/missions/${id}/claim_found_object`, { method: 'POST', credentials: 'same-origin',
                headers: { 'X-CSRF-Token': token, 'X-Requested-With': 'XMLHttpRequest' } });
            if (!r.ok) { note(`Fout: voorwerp bij inzet ophalen lukte niet (${r.status})`); return; }
            const html = await r.text();
            link.style.display = 'none';
            document.getElementById('flash_insert_point')?.insertAdjacentHTML('afterend', html);
            const text = clean(new DOMParser().parseFromString(html, 'text/html').body.textContent).replace(/^×\s*/, '');
            note(text || 'Voorwerp bij inzet gevonden');
        }
        const mission = location.pathname.match(/^\/missions\/(\d+)/);
        if (mission) {
            // Automatisch alarmeren claims in its own hidden windows.
            if (!window.name.startsWith('mks-auto-worker:')) claimFound(mission[1]).catch((e) => ctx.warn('found', e));
            return { stop() {} };
        }
        // The other rewards: only from the map page itself.
        if (!MKS.IS_TOP) return { stop() {} };

        let busy = false;
        let stopped = false;
        let signal = null;

        /* ---- Requests ----------------------------------------------------------- */
        async function read(r, what) {
            if (!r.ok) throw new Error(`${what}: ${r.status}`);
            if (/^\/users\/sign_in/.test(new URL(r.url, location.origin).pathname)) throw new Error('niet ingelogd');
            return new DOMParser().parseFromString(await r.text(), 'text/html');
        }
        const get = async (path) => read(await fetch(path, { credentials: 'same-origin' }), path);
        const pathOf = (el, attr) => new URL(el.getAttribute(attr) || '', location.origin).pathname;
        // Only same-site forms with exactly this path, and only when the game enabled the button.
        const readyForms = (doc, path) => [...doc.querySelectorAll('form')]
            .filter((f) => pathOf(f, 'action') === path && f.querySelector('button:not([disabled]), input[type="submit"]:not([disabled])'));
        async function submit(form) {
            const url = new URL(form.getAttribute('action'), location.origin);
            const body = new URLSearchParams();
            form.querySelectorAll('input[type="hidden"][name]').forEach((i) => body.append(i.name, i.value));
            return read(await fetch(url.pathname + url.search, { method: 'POST', body, credentials: 'same-origin' }), url.pathname);
        }

        /* ---- Daily login bonus: /daily_bonuses, one enabled day button ----------- */
        async function claimDaily() {
            const path = '/daily_bonuses/collect';
            const form = readyForms(await get('/daily_bonuses'), path)[0];
            if (!form) return 0;
            const day = clean(form.textContent);
            await submit(form);
            if (readyForms(await get('/daily_bonuses'), path).length) throw new Error('loginbeloning ophalen lukte niet');
            note(`Loginbeloning opgehaald (${day})`);
            return 1;
        }

        /* ---- Event calendar: /event-calendar, today's day is the green link ------ */
        // Opening /event-calendar/<day> is what a click does. The link can stay green
        // afterwards, so remember the day that was opened.
        async function claimCalendar() {
            const doc = await get('/event-calendar');
            const link = [...doc.querySelectorAll('a.btn-success[href]')].find((a) => /^\/event-calendar\/\d+$/.test(pathOf(a, 'href')));
            if (!link) return 0;
            const label = clean(link.textContent);
            const key = `${new Date().getFullYear()} ${label}`;
            if (GM_getValue(CAL, '') === key) return 0;
            await get(pathOf(link, 'href'));
            GM_setValue(CAL, key);
            note(`Kalendervakje geopend (${label})`);
            return 1;
        }

        /* ---- Tasks and events: /tasks/index, one claim form per task ------------- */
        // Every task is on the page more than once (category tabs), so go by its id.
        async function claimTasks() {
            const tried = new Set();
            const idOf = (f) => new URL(f.getAttribute('action'), location.origin).searchParams.get('task_progress_id');
            const open = (doc) => readyForms(doc, '/tasks/claim_reward').filter((f) => idOf(f));
            let claimed = 0;
            let doc = await get('/tasks/index');
            for (let round = 0; round < MAX_ROUNDS && !stopped; round++) {
                const forms = new Map();
                open(doc).forEach((f) => { if (!tried.has(idOf(f)) && !forms.has(idOf(f))) forms.set(idOf(f), f); });
                if (!forms.size) break;
                for (const [id, form] of forms) {
                    if (stopped) break;
                    tried.add(id);
                    await submit(form);
                }
                doc = await get('/tasks/index');
                const left = new Set(open(doc).map(idOf));
                claimed += [...forms.keys()].filter((id) => tried.has(id) && !left.has(id)).length;
            }
            const failed = new Set(open(doc).map(idOf).filter((id) => tried.has(id))).size;
            if (claimed) note(`${claimed} ${claimed === 1 ? 'taak' : 'taken'} geclaimd`);
            if (failed) throw new Error(`${failed} ${failed === 1 ? 'taak' : 'taken'} claimen lukte niet`);
            return claimed;
        }

        /* ---- One check ----------------------------------------------------------- */
        async function check(gap) {
            if (busy || stopped) return;
            // One tab at a time: the last check by any tab counts.
            if (Date.now() - (Number(GM_getValue(LAST, 0)) || 0) < gap) return;
            busy = true;
            GM_setValue(LAST, Date.now());
            try {
                if (await MKS.remoteStop()) { ctx.status('Gestopt op afstand (STOP-bestand)', { tone: 'warn' }); return; }
                let claimed = 0;
                const errors = [];
                // One failing part must not hold back the others.
                for (const [key, claim] of [['daily', claimDaily], ['calendar', claimCalendar], ['tasks', claimTasks]]) {
                    if (stopped) return;
                    if (!ctx.cfg[key]) continue;
                    try { claimed += await claim(); } catch (e) {
                        // The calendar page only exists during an event.
                        if (key === 'calendar' && /: 404$/.test(e.message)) continue;
                        ctx.warn(key, e);
                        errors.push(e.message);
                    }
                }
                const time = new Date().toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' });
                if (errors.length) {
                    note(`Fout: ${errors.join('; ')}`);
                    ctx.status(`Fout: ${errors.join('; ')}`, { tone: 'error' });
                } else {
                    ctx.status(claimed ? `${claimed} opgehaald om ${time}` : `Niets op te halen (${time})`, { tone: claimed ? 'ok' : 'idle' });
                }
            } finally {
                busy = false;
                ctx.refresh();
            }
        }
        const interval = () => ctx.cfg.checkMin * 60 * 1000;

        /* ---- Signals from the game ----------------------------------------------- */
        // The game marks these menu items when there is something to collect.
        const observer = new MutationObserver(() => {
            const waiting = document.querySelector('#daily-bonus.daily_bonus_not_taken, #event-calendar-navbar.daily_bonus_not_taken, '
                + '#menu_daily_rewards.daily_bonus_not_taken, #completed_tasks_counter:not(.hidden)');
            if (!waiting || signal) return;
            signal = setTimeout(() => { signal = null; check(MIN_GAP); }, 5000);
        });
        ['daily-bonus', 'event-calendar-navbar', 'menu_daily_rewards', 'completed_tasks_counter'].forEach((id) => {
            const el = document.getElementById(id);
            if (el) observer.observe(el, { attributes: true, attributeFilter: ['class'], childList: true });
        });

        /* ---- Dashboard ----------------------------------------------------------- */
        ctx.panel((el) => {
            const rows = loadLog().map((l) => `<tr><td class="mono">${ctx.esc(new Date(l.at).toLocaleString('nl-NL'))}</td><td>${ctx.esc(l.text)}</td></tr>`).join('');
            el.innerHTML = `<h4 class="mks-h">Logboek</h4><div class="mks-tblwrap"><table class="mks-tbl"><tbody>
                ${rows || '<tr><td class="mks-dim">Nog niets opgehaald.</td></tr>'}</tbody></table></div>`;
        });
        ctx.actions([{ label: 'Nu ophalen', kind: 'primary', run: () => check(0) }]);

        // Looks every minute whether it is time, so a changed interval applies right away.
        const timer = setInterval(() => check(interval()), 60 * 1000);
        const first = setTimeout(() => check(MIN_GAP), 5000);
        ctx.onSettings(() => {});
        ctx.status('Wacht op eerste controle', { tone: 'idle' });

        return { stop() { stopped = true; clearInterval(timer); clearTimeout(first); clearTimeout(signal); observer.disconnect(); } };
    },
});
