/* Regional theatrical listings. No private data, no new credentials. */
(function (global) {
    'use strict';
    const $ = id => document.getElementById(id);
    let deps, mode = 'now', page = 0, more = false, busy = false;
    let visible = false, generation = 0, attempted = false;
    let rows = [], usingDemo = false;

    function renderControls() {
        $('cinemaNow').setAttribute('aria-pressed', String(mode === 'now'));
        $('cinemaSoon').setAttribute('aria-pressed', String(mode === 'upcoming'));
        $('cinemaGallery').setAttribute('aria-busy', String(busy));
        $('cinemaMore').hidden = !more;
        $('cinemaMore').disabled = busy;
    }
    function reset() {
        generation++;
        page = 0;
        rows = [];
        more = busy = attempted = usingDemo = false;
        $('cinemaGallery').replaceChildren();
        $('cinemaStatus').textContent = '';
        renderControls();
    }
    function demoRows() {
        const titles = mode === 'now' ? [['El gran hotel Budapest', 2014], ['Interestelar', 2014], ['Nueve reinas', 2000]] : [['Una nueva historia', 2027], ['Próximo estreno (ejemplo)', 2027]];
        return titles.map(([title, year], i) => ({ id: `cinema-demo-${mode}-${i}`, title, year, type: 'movie' }));
    }
    async function load(next = false) {
        if (!visible || busy || (next && !more)) return;
        if (!deps.configured() && !deps.isDemo()) {
            $('cinemaStatus').textContent = 'Cartelera no disponible.';
            return;
        }
        const token = generation;
        const nextPage = next ? page + 1 : 1;
        attempted = busy = true;
        renderControls();
        $('cinemaStatus').textContent = 'Cargando películas…';
        try {
            const mock = !deps.configured();
            const result = mock ? { items: demoRows(), page: 1, more: false } : await deps.api('/api/cinema?' + new URLSearchParams({ mode, page: String(nextPage) }));
            if (token !== generation) return;
            const known = new Set(rows.map(deps.identity));
            for (const item of result.items) {
                const key = deps.identity(item);
                if (known.has(key)) continue;
                known.add(key);
                rows.push(item);
                $('cinemaGallery').append(deps.card(item));
            }
            page = result.page;
            more = Boolean(result.more);
            usingDemo = mock;
            $('cinemaStatus').textContent = mock ? 'Ejemplos de interfaz, no cartelera real.' : rows.length ? '' : 'No hay estrenos informados en esta selección.';
        } catch (error) {
            if (token !== generation) return;
            const status = $('cinemaStatus');
            status.textContent = 'No se pudo cargar la cartelera. ';
            const retry = document.createElement('button');
            retry.type = 'button';
            retry.className = 'textbutton';
            retry.textContent = 'Reintentar';
            retry.onclick = () => load(next);
            status.append(retry);
        } finally {
            if (token === generation) { busy = false; renderControls(); }
        }
    }
    function refresh() {
        if (!deps || !visible) return;
        if (deps.configured() && usingDemo) reset();
        if (!attempted && !busy) load();
    }
    function init(config) {
        deps = config;
        for (const [id, value] of [['cinemaNow', 'now'], ['cinemaSoon', 'upcoming']]) {
            $(id).onclick = () => {
                if (mode === value) return;
                mode = value;
                reset();
                load();
            };
        }
        $('cinemaMore').onclick = () => load(true);
        renderControls();
        if ('IntersectionObserver' in window) {
            const observer = new IntersectionObserver(entries => {
                if (!entries.some(entry => entry.isIntersecting)) return;
                visible = true;
                observer.disconnect();
                refresh();
            }, { rootMargin: '160px' });
            observer.observe($('cinemaFeature'));
        } else { visible = true; refresh(); }
    }
    global.ShuffleCinema = { init, refresh };
})(globalThis);
