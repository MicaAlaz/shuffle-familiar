/* Independent seasonal discovery. Public catalogue only; account history is read on draw. */
(function (global) {
    'use strict';
    const themes = {
        christmas: { title: 'Navidad de película', subtitle: 'Historias para ver entre luces y pan dulce.', kicker: 'ESPECIAL DE DICIEMBRE', examples: [['Mi pobre angelito', 1990, 771], ['El Grinch', 2000, 8871], ['Klaus', 2019, 508965], ['El descanso', 2006, 1581]] },
        halloween: { title: 'Noche de Halloween', subtitle: 'Una noche de sustos y misterios.', kicker: 'ESPECIAL DE OCTUBRE', examples: [['Halloween', 1978, 948], ['Hocus Pocus', 1993, 10439], ['Scream', 1996, 4232]] },
        romance: { title: 'Amor de película', subtitle: 'Historias para enamorarse.', kicker: 'ESPECIAL DE FEBRERO', examples: [['Valentine’s Day', 2010, 32856], ['Antes del amanecer', 1995, 76]] },
        summer: { title: 'Cine de verano', subtitle: 'Vacaciones, aventuras y noches largas.', kicker: 'ESPECIAL DE VERANO', examples: [['Tiburón', 1975, 578], ['Luca', 2021, 508943]] },
        autumn: { title: 'Historias de otoño', subtitle: 'Una manta y una buena historia.', kicker: 'ESPECIAL DE OTOÑO', examples: [['Otoño en Nueva York', 2000, 10641]] },
        winter: { title: 'Cine bajo cero', subtitle: 'Historias para las noches frías.', kicker: 'ESPECIAL DE INVIERNO', examples: [['Frozen', 2013, 109445]] },
        spring: { title: 'Primavera en pantalla', subtitle: 'Nuevas historias, nuevos comienzos.', kicker: 'ESPECIAL DE PRIMAVERA', examples: [['Primavera, verano, otoño, invierno… y primavera', 2003, 113]] }
    };
    const $ = id => document.getElementById(id);
    let deps, run = 0, page = 0, rows = [], more = false, busy = false, visible = false, auth = null, last = null, sourceDemo = false, attempted = false, drawing = false;
    function defaultSeason(month) { return month === 12 ? 'christmas' : month === 10 ? 'halloween' : month === 2 ? 'romance' : month === 1 ? 'summer' : month <= 5 ? 'autumn' : month <= 8 ? 'winter' : 'spring'; }
    function selected() { return $('seasonChoice').value; }
    function update() { const t = themes[selected()]; $('seasonCinema').dataset.season = selected(); $('seasonTitle').textContent = t.title; $('seasonSubtitle').textContent = t.subtitle; $('seasonKicker').textContent = t.kicker; $('seasonMore').hidden = !more; $('seasonMore').disabled = busy || drawing; $('seasonDraw').disabled = busy || drawing || (!deps.configured() && !deps.isDemo()); $('seasonDetailAgain').disabled = busy || drawing; const again = $('seasonResult').querySelector('.season-again'); if (again) again.disabled = busy || drawing; $('seasonGallery').setAttribute('aria-busy', String(busy)); }
    function reset() { run++; attempted = false; page = 0; rows = []; more = false; busy = false; drawing = false; last = null; $('seasonResult').hidden = true; $('seasonResult').replaceChildren(); $('seasonGallery').replaceChildren(); $('seasonStatus').textContent = ''; update(); }
    function mock() { return themes[selected()].examples.map(([title, year, tmdb]) => ({ title, year, type: 'movie', id: 'season-demo-' + tmdb })); }
    async function load(next = false) { if (busy || !visible)
        return; const version = run; attempted = true; busy = true; update(); $('seasonStatus').textContent = 'Buscando películas…'; try {
        const mocked = !deps.configured() && deps.isDemo();
        const d = deps.configured() ? await deps.api('/api/seasonal?' + new URLSearchParams({ season: selected(), page: String(next ? page + 1 : 1) })) : deps.isDemo() ? { items: mock(), page: 1, more: false } : null;
        if (version !== run)
            return;
        if (!d) {
            $('seasonStatus').textContent = 'El catálogo no está disponible.';
            return;
        }
        const seen = new Set(rows.map(deps.identity));
        for (const x of d.items) {
            const key = deps.identity(x);
            if (seen.has(key))
                continue;
            seen.add(key);
            rows.push(x);
            const card = deps.card(x); card.onclick = () => { last = deps.identity(x); deps.open(x, card, true); }; $('seasonGallery').append(card);
        }
        page = d.page;
        more = d.more;
        sourceDemo = mocked;
        $('seasonStatus').textContent = rows.length ? '' : 'No encontramos películas para esta temporada.';
    }
    catch (e) {
        if (version === run)
            $('seasonStatus').textContent = e.message;
    }
    finally {
        if (version === run) {
            busy = false;
            update();
        }
    } }
    async function draw(inDetail = false) { if (busy || drawing)
        return; const account = deps.account(), version = run, unseen = $('seasonUnseen').checked; if (unseen && (!account.connected || !account.historyReady) && !deps.isDemo()) {
        $('seasonStatus').textContent = 'Sincronizá tu historial o desactivá el filtro de vistas.'; if (inDetail) $('seasonDetailStatus').textContent = $('seasonStatus').textContent;
        return;
    } drawing = true; update(); try { if (!rows.length)
        await load(); if (version !== run || account.epoch !== deps.account().epoch)
        return; const eligible = () => rows.filter(x => !deps.blocked(x) && (!unseen || !deps.seen(x, account.watched)) && deps.identity(x) !== last); let candidates = eligible(); for (let i = 0; i < 3 && !candidates.length && more; i++) {
        await load(true);
        if (version !== run || account.epoch !== deps.account().epoch)
            return;
        candidates = eligible();
    } if (!candidates.length) {
        $('seasonStatus').textContent = 'No hay otro título compatible en las páginas cargadas.';
        return;
    } const x = candidates[Math.floor(Math.random() * candidates.length)]; last = deps.identity(x); renderResult(x); $('seasonStatus').textContent = ''; if (inDetail && deps.detailOpen()) deps.open(x, $('seasonDraw'), true); } finally { if (version === run) { drawing = false; update(); if (inDetail) $('seasonDetailStatus').textContent = $('seasonStatus').textContent; } } }
    function renderResult(x) { const box = $('seasonResult'); box.replaceChildren(); box.hidden = false; const card = deps.card(x); card.onclick = () => deps.open(x, card, true); const copy = document.createElement('div'); copy.className = 'national-copy'; const title = document.createElement('strong'); title.textContent = x.title; const meta = document.createElement('p'); meta.className = 'small muted'; meta.textContent = [x.year, x.runtime ? x.runtime + ' min' : '', x.rating ? '★ ' + Number(x.rating).toFixed(1) : ''].filter(Boolean).join(' · '); const synopsis = document.createElement('p'); synopsis.className = 'small'; synopsis.textContent = x.overview || 'Abrí la ficha para conocer más.'; const actions = document.createElement('div'); actions.className = 'season-result-actions'; const detail = document.createElement('button'); detail.className = 'secondary'; detail.textContent = 'Ver ficha'; detail.onclick = () => deps.open(x, detail, true); const again = document.createElement('button'); again.className = 'primary season-again'; again.textContent = '↻ Otra película'; again.onclick = () => draw(); actions.append(detail, again); copy.append(title, meta, synopsis, actions); box.append(card, copy); }
    function resetAccount() { last = null; auth = null; if (deps) {
        reset(); $('seasonUnseen').checked = false;
    } }
    function refresh() { if (!deps)
        return; const a = deps.account(); if (auth !== a.connected) {
        auth = a.connected;
        $('seasonUnseen').checked = a.connected;
    } if (visible && deps.configured() && page && sourceDemo) {
        reset();
        load();
    }
    else if (visible && !page && !busy && !attempted)
        load(); }
    function init(config) { deps = config; $('seasonChoice').value = defaultSeason(new Date().getMonth() + 1); $('seasonChoice').onchange = () => { reset(); load(); }; $('seasonMore').onclick = () => load(true); $('seasonDraw').onclick = () => draw(); $('seasonDetailAgain').onclick = () => draw(true); update(); if ('IntersectionObserver' in window) {
        new IntersectionObserver(entries => { if (entries.some(e => e.isIntersecting)) {
            visible = true;
            if (!page)
                load();
        } }, { rootMargin: '160px' }).observe($('seasonCinema'));
    }
    else {
        visible = true;
        load();
    } }
    global.RandomSeasonal = { init, refresh, resetAccount, defaultSeason };
})(globalThis);
