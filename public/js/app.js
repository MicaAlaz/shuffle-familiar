'use strict';
const $ = id => document.getElementById(id), L = globalThis.ShuffleLogic;
const demoRows = [['movie', 1, 'Interstellar', 2014, 169, 8.8, ['science-fiction', 'drama'], 'Un grupo de exploradores viaja más allá de la galaxia en busca de un futuro para la humanidad.'], ['movie', 2, 'Arrival', 2016, 116, 8.1, ['science-fiction', 'drama'], 'Una lingüista intenta comunicarse con visitantes de otro mundo.'], ['show', 3, 'Severance', 2022, 0, 8.8, ['science-fiction', 'thriller'], 'Un procedimiento separa los recuerdos laborales de la vida personal.'], ['movie', 4, 'The Grand Budapest Hotel', 2014, 99, 8.1, ['comedy', 'drama'], 'Las aventuras de un conserje y su protegido en un hotel europeo.'], ['show', 5, 'The Bear', 2022, 0, 8.3, ['drama', 'comedy'], 'Un chef vuelve a Chicago para dirigir el negocio familiar.'], ['movie', 6, 'Past Lives', 2023, 106, 7.9, ['romance', 'drama'], 'Dos amigos de infancia se reencuentran después de muchos años.'], ['movie', 7, 'Parasite', 2019, 132, 8.5, ['thriller', 'drama'], 'Dos familias de mundos muy distintos terminan entrelazadas.'], ['show', 8, 'Dark', 2017, 0, 8.8, ['science-fiction', 'thriller'], 'La desaparición de un niño revela secretos de un pequeño pueblo.'], ['movie', 9, 'Dune: Part Two', 2024, 166, 8.6, ['science-fiction', 'adventure'], 'Paul Atreides enfrenta una decisión que cambiará el destino del universo.'], ['movie', 10, 'Aftersun', 2022, 102, 7.7, ['drama'], 'Una mujer recuerda unas vacaciones con su padre.'], ['show', 11, 'Fleabag', 2016, 0, 8.6, ['comedy', 'drama'], 'Una joven londinense intenta navegar su vida y sus vínculos.'], ['movie', 12, 'Knives Out', 2019, 130, 7.9, ['mystery', 'comedy'], 'Un detective investiga una muerte en una familia excéntrica.']];
const demoItems = demoRows.map(([type, id, title, year, runtime, rating, genres, overview]) => ({ type, id, title, year, runtime, rating, genres, overview, listedAt: new Date(Date.now() - (id % 2 ? 240 : 90) * 86400000).toISOString() }));
const demoPosterPaths = { "1": "gEU2QniE6E77NI6lCU6MxlNBvIx.jpg", "2": "x2FJsf1ElAgr63Y3PNPtJrcmpoe.jpg", "3": "pPHpeI2X1qEd1CS1SeyrdhZ4qnT.jpg", "4": "eWdyYQreja6JGCzqHWXpWHDrrPo.jpg", "5": "sHFlbKS3WLqMnp9t2ghADIJFnuQ.jpg", "6": "k3waqVXSnvCZWfJYNtdamTgTtTA.jpg", "7": "7IiTTgloJzvGI1TAYymCfbfl3vT.jpg", "8": "apbrbWs8M9lyOpJYU5WXrpFbk1Z.jpg", "9": "1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg", "10": "y8qHa4iGO8PZCU4QhMq77NaqDj0.jpg", "11": "27vEYsRKa3eAniwmoccOoluEXQ1.jpg", "12": "pThyQovXQrw2m0s9x82twj48Jq4.jpg" };
for (const x of demoItems) {
    if ([1, 2, 3, 4, 5, 7, 8, 9, 12].includes(x.id))
        x.poster = "https://image.tmdb.org/t/p/w342/" + demoPosterPaths[x.id];
}
const awardData = { "oscars": { "year": 2026, "type": "movie", "source": "https://www.oscars.org/oscars/ceremonies/2026", "items": [{ "title": "One Battle After Another", "year": 2025, "winner": true, "category": "Mejor película", "query": "One Battle After Another" }, { "title": "Bugonia", "year": 2025, "winner": false, "category": "Mejor película", "query": "Bugonia" }, { "title": "F1", "year": 2025, "winner": false, "category": "Mejor película", "query": "F1" }, { "title": "Frankenstein", "year": 2025, "winner": false, "category": "Mejor película", "query": "Frankenstein" }, { "title": "Hamnet", "year": 2025, "winner": false, "category": "Mejor película", "query": "Hamnet" }, { "title": "Marty Supreme", "year": 2025, "winner": false, "category": "Mejor película", "query": "Marty Supreme" }, { "title": "The Secret Agent", "year": 2025, "winner": false, "category": "Mejor película", "query": "O Agente Secreto" }, { "title": "Sentimental Value", "year": 2025, "winner": false, "category": "Mejor película", "query": "Sentimental Value" }, { "title": "Sinners", "year": 2025, "winner": false, "category": "Mejor película", "query": "Sinners" }, { "title": "Train Dreams", "year": 2025, "winner": false, "category": "Mejor película", "query": "Train Dreams" }] }, "emmys": { "year": 2026, "type": "show", "source": "https://www.televisionacademy.com/awards/nominees-winners/2026/", "items": [{ "title": "The Diplomat", "year": 2023, "winner": false, "category": "Drama" }, { "title": "The Gilded Age", "year": 2022, "winner": false, "category": "Drama" }, { "title": "A Knight of the Seven Kingdoms", "year": 2026, "winner": false, "category": "Drama" }, { "title": "Paradise", "year": 2025, "winner": false, "category": "Drama" }, { "title": "The Pitt", "year": 2025, "winner": true, "category": "Drama" }, { "title": "Pluribus", "year": 2025, "winner": false, "category": "Drama" }, { "title": "Slow Horses", "year": 2022, "winner": false, "category": "Drama" }, { "title": "Your Friends & Neighbors", "year": 2025, "winner": false, "category": "Drama" }, { "title": "Abbott Elementary", "year": 2021, "winner": false, "category": "Comedia" }, { "title": "The Bear", "year": 2022, "winner": false, "category": "Comedia" }, { "title": "Hacks", "year": 2021, "winner": false, "category": "Comedia" }, { "title": "Margo's Got Money Troubles", "year": 2026, "winner": false, "category": "Comedia" }, { "title": "Nobody Wants This", "year": 2024, "winner": false, "category": "Comedia" }, { "title": "Only Murders in the Building", "year": 2021, "winner": false, "category": "Comedia" }, { "title": "Shrinking", "year": 2023, "winner": false, "category": "Comedia" }, { "title": "Widow's Bay", "year": 2026, "winner": true, "category": "Comedia" }, { "title": "All Her Fault", "year": 2025, "winner": false, "category": "Miniserie" }, { "title": "The Beast in Me", "year": 2025, "winner": false, "category": "Miniserie" }, { "title": "Beef", "year": 2023, "winner": false, "category": "Miniserie" }, { "title": "DTF St. Louis", "year": 2026, "winner": true, "category": "Miniserie" }, { "title": "Love Story", "year": 2026, "winner": false, "category": "Miniserie" }] } };
const genreNames = { 'science-fiction': 'Ciencia ficción', 'drama': 'Drama', 'thriller': 'Suspenso', 'comedy': 'Comedia', 'romance': 'Romance', 'adventure': 'Aventura', 'mystery': 'Misterio', 'action': 'Acción', 'animation': 'Animación', 'crime': 'Crimen', 'fantasy': 'Fantasía', 'horror': 'Terror', 'documentary': 'Documental', 'history': 'Historia', 'family': 'Familiar', 'war': 'Bélica', 'music': 'Música', 'western': 'Western' };
const externalModes = new Set(['popular', 'trending', 'top']);
let excludedCountries = new Set();
let avoidWarnings = new Set(), avoidUnknown = false;
let visualTheme = 'tinto';
let blockedMedia = [], blindRevealed = false, cloudConfigured = false, cloudRevision = null, cloudAccount = '', cloudTimer = null, cloudBusy = false, cloudDirty = false, cloudLast = '', cloudConflict = false;
let nationalAutoAccount = '', nationalAuthState = null;
const nationalTotals = new Map();
const nationalCatalogueErrors = new Set();
let previousMain = [], previousModal = [];
const nationalDrawn = new Set(), mainDrawn = new Set();
let nationalCountry = 'AR', nationalGoal = 50, nationalData = null, nationalRun = 0, nationalBusy = false, nationalLast = null;
let preset = '', prefKey = '', onlyPreferred = false, subscriptionIds = new Set(), savedHistoryKey = '', room = null, roomBusy = false;
let personalScan = null, partialProviderPage = false;
let generalGroupProvider = null, groupPage = 1, groupMore = false, groupTrigger = null, unseenTouched = false;
const ideaPool = ['avengers', 'lotr', 'harry', 'haunting', 'nolan', 'villeneuve', 'netflix', 'disney'];
let profile = null, syncing = false, syncGeneration = 0, syncError = "", listsReady = false;
let tmdbConfigured = false;
let discoveryMode = "lists", resumeItems = [], collections = {}, collectionVersion = 0;
let sources = [], watched = new Set(), excluded = new Set(), history = [], current = null, type = 'all', expanded = false, connected = false, configured = false, demo = true, busy = false, drawVersion = 0, filterSet = new Set(), loadCount = 0, historyReady = true;
for (const x of demoItems)
    x.countries = ({ 1: ['US', 'GB'], 2: ['US'], 3: ['US'], 4: ['US', 'DE'], 5: ['US'], 6: ['US', 'KR'], 7: ['KR'], 8: ['DE'], 9: ['US', 'CA'], 10: ['GB', 'US'], 11: ['GB'], 12: ['US'] })[x.id] || [];
const demoWatched = ['movie:1', 'show:8', 'show:5', 'show:3', 'movie:7'];
function initDemo() { previousMain = []; previousModal = []; mainDrawn.clear(); if (typeof closeGroup === 'function')
    closeGroup(); discoveryMode = 'lists'; collections = {}; resumeItems = [{ ...demoItems[4], resume: { watched: 12, aired: 38, lastWatched: new Date(Date.now() - 110 * 86400000).toISOString(), next: { season: 2, number: 5 } } }, { ...demoItems[2], resume: { watched: 4, aired: 19, lastWatched: new Date(Date.now() - 78 * 86400000).toISOString(), next: { season: 1, number: 5 } } }]; demo = true; connected = false; historyReady = true; sources = [{ id: 'demo-w', name: 'Mi watchlist', kind: 'demo', selected: true, items: demoItems.slice(0, 9) }, { id: 'demo-m', name: 'Cine pendiente', kind: 'demo', selected: true, items: [demoItems[1], demoItems[3], ...demoItems.slice(9)] }, { id: 'demo-s', name: 'Series para maratonear', kind: 'demo', selected: false, items: demoItems.filter(x => x.type === 'show') }]; watched = new Set([...demoWatched, 'movie:tmdb-24428']); excluded.clear(); history = []; current = null; $('unseen').checked = true; }
const elem = (tag, cls, txt) => { const e = document.createElement(tag); if (cls)
    e.className = cls; if (txt != null)
    e.textContent = txt; return e; };
function notice(message = '') { const e = $('notice'); e.hidden = !message; e.textContent = message; }
function filters() { return { type: discoveryMode === 'resume' ? 'show' : type, unseen: discoveryMode !== 'resume' && (demo || connected && historyReady) && $('unseen').checked, genre: discoveryMode === 'resume' ? '' : $('genre').value, runtime: discoveryMode === 'resume' ? 0 : Number($('runtime').value), rating: discoveryMode === 'resume' ? 0 : Number($('rating').value), runtimePending: !demo, complete: discoveryMode !== 'resume' && $('completeOnly').checked }; }
function all() { if (discoveryMode === 'resume')
    return resumeItems; if (discoveryMode === 'forgotten')
    return L.unique(sources.filter(x => x.kind === 'watchlist' || x.selected)).filter(x => x.listedAt && Date.parse(x.listedAt) < Date.now() - 180 * 86400000); if (discoveryMode !== 'lists')
    return collections[discoveryMode] || []; return L.unique(sources.filter(x => x.selected)); }
const modeLabels = { forgotten: 'Pendientes olvidados', recommended: 'Para vos', popular: 'Catálogo general', trending: 'Tendencias', top: 'Mejor valoradas', lists: 'Sorteo de listas', resume: 'Retomá una serie', year: 'Películas del año', oscars: 'Oscar 2026', emmys: 'Emmy 2026', group: 'Colección elegida' };
const descriptions = { forgotten: 'Guardados hace al menos 180 días, con fecha de alta conocida.', recommended: 'Recomendaciones de Trakt basadas en tu actividad y preferencias.', popular: 'Descubrí películas y series de distintas épocas, no solo las populares. Cada sorteo consulta una nueva muestra de TMDB.', trending: 'Títulos en tendencia semanal de TMDB.', top: 'Títulos mejor puntuados en TMDB con al menos 300 votos.', group: 'Colección seleccionada. El sorteo respeta tus filtros y tu historial.', resume: 'Series empezadas, con episodios emitidos pendientes. No incluye series al día.', year: 'Películas populares del año actual, ya estrenadas según TMDB o Trakt.', oscars: 'Películas nominadas a Mejor película en la ceremonia 2026.', emmys: 'Series nominadas a las categorías principales de la ceremonia 2026.' };
function demoCollection(mode) { if (mode === 'recommended')
    return demoItems.slice(1, 6); if (externalModes.has(mode)) {
    const extra = [{ type: 'movie', id: 901, title: 'Blade Runner 2049', year: 2017, rating: 8.0, runtime: 164, genres: ['science-fiction', 'drama'], overview: 'Un agente descubre un secreto del pasado.', poster: 'https://image.tmdb.org/t/p/w342/gajva2L0rPYkEWjzgFlBXCAVBE5.jpg' }, { type: 'show', id: 902, title: 'The Last of Us', year: 2023, rating: 8.6, genres: ['drama'], overview: 'Dos sobrevivientes atraviesan un mundo devastado.' }];
    return [...demoItems, ...extra].filter(x => mode !== 'top' || x.rating >= 8);
} if (mode === 'year')
    return new Date().getFullYear() === 2026 ? ['Project Hail Mary', 'Hoppers', 'The Odyssey', 'Toy Story 5', 'Spider-Man: Brand New Day'].map((title, i) => ({ id: 300 + i, title, type: 'movie', year: 2026, genres: [], overview: 'Título de ejemplo del catálogo de estrenos.' })) : []; const set = awardData[mode]; return set.items.map((a, i) => ({ ...demoItems.find(x => x.title === a.title), id: demoItems.find(x => x.title === a.title)?.id || 400 + (mode === 'emmys' ? 100 : 0) + i, title: a.title, type: set.type, year: a.year, genres: demoItems.find(x => x.title === a.title)?.genres || [], award: { year: set.year, category: a.category, winner: a.winner } })); }
function broadMode() { return tmdbConfigured && !demo && (discoveryMode === 'popular' || discoveryMode === 'group' && generalGroupProvider); }
function samplePath() { const q = new URLSearchParams({ type, genre: $('genre').value, rating: $('rating').value, year: discoveryMode === 'popular' ? $('catalogYear').value : '', ...(discoveryMode === 'group' && generalGroupProvider ? { provider: generalGroupProvider } : $('subOnly').checked && subscriptionIds.size ? { provider: [...subscriptionIds].join('|') } : {}), ...(['gems', 'classics', 'nostalgia'].includes(preset) ? { preset } : {}), runtime: $('runtime').value }); return '/api/sample?' + q; }
function updateModeUI() { updatePreferenceControls(); const select = $('mobileSource'); if (select) {
    select.value = [...select.options].some(o => o.value === discoveryMode) ? discoveryMode : 'popular';
    select.disabled = busy || loadCount > 0;
} document.querySelectorAll('[data-mode]').forEach(b => { b.classList.toggle('active', b.dataset.mode === discoveryMode); b.setAttribute('aria-pressed', String(b.dataset.mode === discoveryMode)); b.disabled = busy || loadCount > 0; }); const lists = discoveryMode === 'lists', resume = discoveryMode === 'resume'; $('generalPlatform').disabled = !connected || busy || loadCount > 0; if (!connected)
    $('generalPlatform').checked = true; $('scopeHint').textContent = $('generalPlatform').checked ? 'Todo el catálogo de la plataforma (Argentina).' : 'Tu watchlist y las listas seleccionadas en Sorteo de listas; se verifica disponibilidad por título.'; $('sourceHeading').textContent = lists ? 'Tus listas y filtros' : 'Filtros del sorteo'; $('personal').hidden = !lists; $('personalHint').textContent = connected ? 'Elegí las listas para sortear.' : demo ? 'Listas de ejemplo: conectá Trakt para ver las tuyas.' : 'Conectá Trakt para ver tus listas o importá una lista pública.'; $('catalogControls').hidden = !externalModes.has(discoveryMode) || discoveryMode === 'trending'; $('catalogYear').disabled = discoveryMode === 'trending' || busy || loadCount > 0; $('runtimeHint').hidden = resume; $('resumeFilter').hidden = !resume; $('collectionInfo').hidden = lists || discoveryMode === 'popular'; $('collectionInfo').textContent = lists ? '' : descriptions[discoveryMode] + (demo ? ' Datos de ejemplo para la demo.' : ''); $('unseenRow').hidden = resume; document.querySelector('.segmented').hidden = resume || !['lists', 'group', 'popular', 'trending', 'top'].includes(discoveryMode); $('genreQuery').disabled = resume; $('genrePicker').classList.toggle('disabled', resume); if (resume)
    $('genrePicker').open = false; $('runtime').disabled = resume || discoveryMode === 'emmys' || type === 'show'; if ($('runtime').disabled)
    $('runtime').value = '0'; if (discoveryMode === 'resume') {
    $('genre').disabled = true;
    $('rating').disabled = true;
}
else {
    $('genre').disabled = false;
    $('rating').disabled = false;
} $('heroMode').textContent = modeLabels[discoveryMode].toUpperCase(); $('currentYear').textContent = new Date().getFullYear(); }
async function chooseMode(mode, force = false) { if (externalModes.has(mode) && mode !== discoveryMode)
    force = true; if (busy || loadCount || (!force && mode === discoveryMode && (['lists', 'resume'].includes(mode) || collections[mode])))
    return; const changed = mode !== discoveryMode; if (changed)
    previousMain = []; if (changed)
    $('genreQuery').value = ''; discoveryMode = mode; generalGroupProvider = null; current = null; drawVersion++; if (changed) {
    type = 'all';
    $('genre').value = '';
    $('runtime').value = '0';
    $('rating').value = '0';
    document.querySelectorAll('[data-type]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.type === 'all')));
} resultRender(); notice(''); if (mode === 'resume' && !demo && !connected) {
    notice('Conectá tu cuenta de Trakt para buscar series pendientes.');
} if (!['lists', 'resume', 'forgotten'].includes(mode) && (force || !collections[mode])) {
    if (demo && !configured && !tmdbConfigured) {
        collections[mode] = demoCollection(mode).filter(x => !externalModes.has(mode) || !$('catalogYear').value || mode === 'trending' || String(x.year) === $('catalogYear').value);
    }
    else {
        delete collections[mode];
        busy = true;
        render();
        notice('Cargando ' + modeLabels[mode] + '…');
        try {
            const data = await api(mode === 'recommended' ? '/api/recommendations' : mode === 'popular' && tmdbConfigured ? samplePath() : '/api/discover?kind=' + mode + (externalModes.has(mode) && mode !== 'trending' && $('catalogYear').value ? '&year=' + encodeURIComponent($('catalogYear').value) : ''));
            if (demo) {
                closeGroup();
                demo = false;
                sources = [];
                watched.clear();
                resumeItems = [];
                excluded.clear();
                history = [];
                collections = {};
                $('unseen').checked = false;
                sourceRender();
            }
            collections[mode] = data.items;
            notice(data.warning && /error|parcial|fall|no se pudo/i.test(data.warning) ? data.warning : '');
        }
        catch (e) {
            notice(e.message);
        }
        finally {
            busy = false;
        }
    }
} render(); }
function isBlocked(x) { return blockedMedia.some(b => L.identity(b) === L.identity(x) || L.key(b) === L.key(x)); }
function pool() { if (connected && !historyReady && $('unseen').checked && discoveryMode !== 'resume')
    return []; const rows = L.candidates(discoveryMode === 'resume' ? L.resumeCandidates(all(), Number($('days').value)) : all(), filters(), watched, excluded).filter(x => !isBlocked(x)); return $('subOnly').checked && !broadMode() ? rows.filter(x => x.providerIds?.some(id => subscriptionIds.has(String(id)))) : rows; }
function sourceRender() { const list = $('sources'); list.replaceChildren(); for (const s of sources) {
    const label = elem('label', 'source'), input = elem('input');
    input.type = 'checkbox';
    input.checked = s.selected;
    input.disabled = !!s.loading;
    input.setAttribute('aria-label', s.name);
    const icon = elem('span', 'sourceicon', s.id.includes('watchlist') || s.id === 'demo-w' ? '▤' : s.kind === 'liked' ? '♡' : s.kind === 'import' ? '↗' : '▧');
    icon.setAttribute('aria-hidden', 'true');
    const text = elem('span', 'sourcetext');
    text.append(elem('strong', '', s.name), elem('small', '', s.loading ? 'Cargando…' : s.kind === 'demo' ? 'Lista de ejemplo' : s.kind === 'own' ? 'Lista personal' : s.kind === 'liked' ? 'Guardada con Me gusta' : s.kind === 'import' ? 'Lista importada' : 'Tu lista de pendientes'));
    label.append(input, icon, text, elem('span', 'n', s.loading ? '…' : s.items ? String(s.items.length) : s.count ?? '—'));
    input.addEventListener('change', async () => { s.selected = input.checked; if (activeGroup?.kind === 'platform' && !$('generalPlatform').checked)
        closeGroup(); if (discoveryMode === 'group' && !generalGroupProvider)
        chooseMode('lists'); if (s.selected && !s.items) {
        s.loading = true;
        loadCount++;
        sourceRender();
        render();
        try {
            s.items = (await api('/api/list?id=' + encodeURIComponent(s.id) + '&kind=' + encodeURIComponent(s.kind))).items;
        }
        catch (e) {
            s.selected = false;
            notice(e.message);
        }
        finally {
            s.loading = false;
            loadCount--;
            sourceRender();
            render();
        }
    }
    else
        render(); });
    list.append(label);
} }
function render() {
    RandomSeasonal.refresh();
    ShuffleCinema.refresh();
    renderNational();
    updateModeUI();
    for (const update of searchPickerUpdates)
        update();
    $('countryAdd').disabled = busy || loadCount > 0 || !$('countrySelect').options.length;
    for (const b of $('countryChips').querySelectorAll('button'))
        b.disabled = busy || loadCount > 0;
    if (typeof updateGroupButtons === 'function')
        updateGroupButtons();
    let a = all(), f = filters();
    renderGenreOptions();
    f = filters();
    const p = pool();
    const remainingDraws = p.filter(x=>!mainDrawn.has(L.identity(x))).length;
    $('excludedCount').textContent = `${excluded.size} descartado${excluded.size === 1 ? '' : 's'}`;
    $('poolCount').textContent = `(${p.length})`;
    const blocked = connected && !historyReady && $('unseen').checked && discoveryMode !== 'resume';
    updateSagaDiscovery();
    $('draw').disabled = busy || loadCount > 0 || blocked || (!broadMode() && p.length === 0);
    $('skip').disabled = busy || loadCount > 0;
    $('previousTitle').disabled = busy || loadCount > 0 || !previousMain.length;
    $('drawLabel').textContent = !busy && !broadMode() && p.length && !remainingDraws ? 'Reiniciar sorteos' : busy ? 'Cargando…' : loadCount ? 'Cargando listas…' : blocked ? 'Historial pendiente' : !p.length && !broadMode() ? 'Sin títulos disponibles' : current ? 'Otro título' : discoveryMode === 'resume' ? 'Elegir serie para retomar' : 'Sorprendeme';
    $('expand').hidden = p.length <= 6;
    $('expand').textContent = expanded ? 'Ver menos' : 'Ver todos';
    $('mode').replaceChildren(elem('i'), document.createTextNode(connected ? (profile ? ' @' + profile.username : ' Trakt · cuenta sin identificar') : demo ? ' Modo demo' : ' Sin cuenta'));
    $('profileLink').hidden = !profile || !connected;
    if (profile && connected) {
        $('profileLink').textContent = 'Ver perfil';
        $('profileLink').href = 'https://app.trakt.tv/users/' + encodeURIComponent(profile.username);
    }
    $('mode').classList.toggle('connected', connected);
    $('historyStatus').textContent = connected ? (historyReady ? ($('unseen').checked ? 'Excluye lo visto en Trakt' : 'Incluye títulos ya vistos') : (syncing ? ($('unseen').checked ? 'Sincronizando historial… esperá o desactivá el filtro' : 'Sincronizando historial… puede incluir vistos') : ($('unseen').checked ? 'Historial no disponible · reintentá o desactivá el filtro' : 'Historial no disponible · puede incluir vistos'))) : demo ? 'Historial de ejemplo' : 'Sin cuenta: no podemos excluir títulos vistos';
    $('connect').textContent = connected ? 'Cerrar sesión' : 'Conectar Trakt ↗';
    $('connect').disabled = busy || loadCount > 0;
    $('switchTrakt').hidden = !configured || demo; $('switchTrakt').disabled = busy || loadCount > 0;
    $('refresh').hidden = !connected;
    $('refresh').disabled = syncing;
    $('syncNotice').hidden = !syncing && !syncError;
    $('syncText').textContent = syncing ? 'Sincronizando Trakt… Podés usar el catálogo público sin el filtro de vistos.' : syncError;
    $('retrySync').hidden = syncing || !connected;
    $('unseen').disabled = !connected && !demo;
    if (discoveryMode === 'resume')
        $('unseen').disabled = true;
    if (!busy && current && !p.some(x => L.key(x) === L.key(current))) {
        current = null;
        drawVersion++;
        resultRender();
    }
    const list = $('pool');
    list.replaceChildren();
    if (!p.length)
        list.append(elem('div', 'empty', busy || loadCount ? 'Cargando títulos…' : 'No hay títulos elegibles. Probá otro origen o quitá algún filtro.'));
    for (const x of (expanded ? p : p.slice(0, 6))) {
        const tile = elem('div', 'tile'), art = elem('div', 'tileart', x.type === 'movie' ? '▣' : '▤'), copy = elem('div');
        if (x.poster) {
            const img = elem('img', 'tileposter');
            img.loading = 'lazy';
            img.alt = '';
            img.src = x.poster;
            img.onerror = () => img.remove();
            art.append(img);
        }
        copy.append(elem('strong', '', x.title), elem('small', '', `${x.year || '—'} · ${x.award ? (x.award.winner ? 'Ganadora' : 'Nominada') : (x.resume ? x.resume.watched + '/' + x.resume.aired + ' episodios' : x.type === 'movie' ? 'Película' : 'Serie')}`));
        tile.append(art, copy);
        list.append(tile);
    }
    historyRender();
    MatineExperience.loading(busy || loadCount > 0);
    MatineExperience.member({profile,connected,demo,stats:nationalData});
    MatineVideoclub.refresh();
    applyGuestUI();
}
function historyRender() { persistHistory(); const h = $('history'); h.replaceChildren(); if (!history.length)
    h.textContent = 'Todavía no hay sorteos.';
else
    for (const x of history.slice(0, 10))
        h.append(elem('span', '', x.title)); }
function resultRender() { const r = $('result'), a = $('art'); r.replaceChildren(); a.classList.remove('real'); a.style.backgroundImage = ''; $('skip').hidden = !current; $('resultIndex').textContent = current ? `RESULTADO ${String(history.length).padStart(2, '0')}` : 'LISTO PARA SORTEAR'; const copy = elem('div', 'resultcopy'); r.classList.toggle('result-empty', !current); if (!current) {
    copy.append(elem('div', 'meta', 'LA FUNCIÓN EMPIEZA ACÁ'), elem('h3', '', 'Una buena historia te espera.'), elem('p', '', 'Dale al azar una oportunidad.'));
    const montage = elem('div', 'cinema-montage');
    montage.setAttribute('aria-hidden', 'true');
    for (const id of [4, 1, 7]) {
        const cover = elem('div', 'montage-cover');
        cover.append(elem('span', 'montage-fallback', demoItems.find(x => x.id === id)?.title || 'Cine'));
        const img = elem('img');
        img.src = 'https://image.tmdb.org/t/p/w342/' + demoPosterPaths[id];
        img.alt = '';
        img.onerror = () => img.remove();
        cover.append(img);
        montage.append(cover);
    }
    r.append(copy, montage);
    return;
} const x = current; if (x.fanart) {
    a.style.backgroundImage = `url("${x.fanart}")`;
    a.classList.add('real');
} const frame = elem('div', 'poster-frame'); const fallback = elem('div', 'poster-fallback', '▧'); fallback.append(elem('small', '', 'Sin póster disponible')); frame.append(fallback); if (x.poster) {
    const img = elem('img', 'poster');
    img.src = x.poster;
    img.alt = 'Póster de ' + x.title;
    img.onerror = () => img.remove();
    frame.append(img);
} r.append(frame); const meta = [x.type === 'movie' ? 'PELÍCULA' : 'SERIE', x.year, x.runtime ? `${x.runtime} min${x.type === 'show' ? '/episodio' : ''}` : '', x.rating ? `★ ${Number(x.rating).toFixed(1)}${demo ? ' (demo)' : x.tmdbOnly ? ' (TMDB)' : ''}` : ''].filter(Boolean).join('  ·  '); copy.append(elem('div', 'meta', meta), elem('h3', '', x.title)); const detailButton = elem('button', 'secondary main-detail', 'Ver ficha completa'); detailButton.type = 'button'; detailButton.onclick = () => openTitleDetail(x, detailButton); copy.append(detailButton); appendResultActions(copy, x); if (!$('blindMode').checked)
    copy.append(elem('p', 'synopsis', x.overview || 'No hay sinopsis disponible.'));
else {
    const reveal = elem('button', 'textbutton', 'Mostrar sinopsis');
    reveal.type = 'button';
    reveal.onclick = () => { reveal.replaceWith(elem('p', 'synopsis', x.overview || 'No hay sinopsis disponible.')); };
    copy.append(reveal);
} if (x.award)
    copy.append(elem('div', 'award-tag', `${x.award.winner ? '★ Ganadora' : '✦ Nominada'} · ${x.award.category} · ${x.award.year}`)); if (x.resume) {
    const q = x.resume, days = Math.floor((Date.now() - Date.parse(q.lastWatched)) / 86400000);
    copy.append(elem('p', 'resume-copy', `Hace ${days} días que no la mirás · ${q.watched} de ${q.aired} episodios vistos`));
    const bar = elem('progress', 'resume-progress');
    bar.max = q.aired;
    bar.value = q.watched;
    bar.setAttribute('aria-label', 'Progreso de la serie');
    copy.append(themedProgress(bar, x));
    if (q.next)
        copy.append(elem('p', 'next-episode', `Siguiente: T${q.next.season} · E${q.next.number}${q.next.title ? ' — ' + q.next.title : ''}`));
    else
        copy.append(elem('p', 'tiny', 'Consultá el siguiente episodio en Trakt.'));
} if (x.sources?.length)
    copy.append(elem('p', 'tiny', 'En ' + x.sources.join(' · '))); if (!demo && x.id) {
    const a = elem('a', 'result-external', x.tmdbOnly ? 'Ver en TMDB ↗' : 'Ver en Trakt ↗');
    a.href = x.tmdbOnly ? `https://www.themoviedb.org/${x.type === 'movie' ? 'movie' : 'tv'}/${x.tmdb}` : `https://app.trakt.tv/${x.type === 'movie' ? 'movies' : 'shows'}/${encodeURIComponent(x.slug || x.id)}`;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    copy.append(a);
} r.append(copy); }
const countryCodes = ["AW", "AF", "AO", "AI", "AX", "AL", "AD", "AE", "AR", "AM", "AS", "AQ", "TF", "AG", "AU", "AT", "AZ", "BI", "BE", "BJ", "BQ", "BF", "BD", "BG", "BH", "BS", "BA", "BL", "BY", "BZ", "BM", "BO", "BR", "BB", "BN", "BT", "BV", "BW", "CF", "CA", "CC", "CH", "CL", "CN", "CI", "CM", "CD", "CG", "CK", "CO", "KM", "CV", "CR", "CU", "CW", "CX", "KY", "CY", "CZ", "DE", "DJ", "DM", "DK", "DO", "DZ", "EC", "EG", "ER", "EH", "ES", "EE", "ET", "FI", "FJ", "FK", "FR", "FO", "FM", "GA", "GB", "GE", "GG", "GH", "GI", "GN", "GP", "GM", "GW", "GQ", "GR", "GD", "GL", "GT", "GF", "GU", "GY", "HK", "HM", "HN", "HR", "HT", "HU", "ID", "IM", "IN", "IO", "IE", "IR", "IQ", "IS", "IL", "IT", "JM", "JE", "JO", "JP", "KZ", "KE", "KG", "KH", "KI", "KN", "KR", "KW", "LA", "LB", "LR", "LY", "LC", "LI", "LK", "LS", "LT", "LU", "LV", "MO", "MF", "MA", "MC", "MD", "MG", "MV", "MX", "MH", "MK", "ML", "MT", "MM", "ME", "MN", "MP", "MZ", "MR", "MS", "MQ", "MU", "MW", "MY", "YT", "NA", "NC", "NE", "NF", "NG", "NI", "NU", "NL", "NO", "NP", "NR", "NZ", "OM", "PK", "PA", "PN", "PE", "PH", "PW", "PG", "PL", "PR", "KP", "PT", "PY", "PS", "PF", "QA", "RE", "RO", "RU", "RW", "SA", "SD", "SN", "SG", "GS", "SH", "SJ", "SB", "SL", "SV", "SM", "SO", "PM", "RS", "SS", "ST", "SR", "SK", "SI", "SE", "SZ", "SX", "SC", "SY", "TC", "TD", "TG", "TH", "TJ", "TK", "TM", "TL", "TO", "TT", "TN", "TR", "TV", "TW", "TZ", "UG", "UA", "UM", "UY", "US", "UZ", "VA", "VC", "VE", "VG", "VI", "VN", "VU", "WF", "WS", "YE", "ZA", "ZM", "ZW"];
const countryNames = new Intl.DisplayNames(['es'], { type: 'region' });
const countryName = c => countryNames.of(c) || c;
const searchText = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
function paintPicker(select, list, choose, multi = false) {
    const focus = list.contains(document.activeElement) ? document.activeElement.dataset.value : null;
    list.replaceChildren();
    const opts = Array.from(select.options);
    for (const opt of opts) {
        const b = elem('button', 'picker-option', opt.textContent);
        b.type = 'button';
        b.dataset.value = opt.value;
        b.disabled = select.disabled || opt.disabled || (multi && (busy || loadCount > 0));
        if (!multi)
            b.setAttribute('aria-pressed', String(opt.value === select.value));
        b.onclick = () => choose(opt.value);
        list.append(b);
    }
    if (!opts.length)
        list.append(elem('p', 'tiny muted', 'Sin coincidencias.'));
    if (focus !== null)
        Array.from(list.querySelectorAll('button')).find(b => b.dataset.value === focus)?.focus();
}
const searchPickerUpdates = [];
function enhanceSearchSelect(id, label) {
    const select = $(id), wrap = elem('details', 'genre-picker searchable-picker'), summary = elem('summary', '', select.selectedOptions[0]?.textContent || label), panel = elem('div', 'genre-options'), input = elem('input'), list = elem('div', 'picker-choices');
    input.type = 'search';
    input.placeholder = 'Buscar…';
    input.autocomplete = 'off';
    input.setAttribute('aria-label', 'Buscar ' + label.toLowerCase());
    list.setAttribute('role', 'group');
    list.setAttribute('aria-label', label);
    select.before(wrap);
    if (id === 'nationalCountry') { summary.id = 'nationalCountrySummary'; summary.setAttribute('aria-labelledby', 'nationalCountryLabel nationalCountrySummary'); }
    wrap.append(summary, panel);
    panel.append(input, list, select);
    select.hidden = true;
    function update() { summary.textContent = select.selectedOptions[0]?.textContent || label; wrap.classList.toggle('disabled', select.disabled); if (select.disabled)
        wrap.open = false; const q = searchText(input.value); list.replaceChildren(); for (const opt of select.options) {
        if (!searchText(opt.textContent).includes(q))
            continue;
        const b = elem('button', 'picker-option', opt.textContent);
        b.type = 'button';
        b.disabled = select.disabled || opt.disabled;
        b.setAttribute('aria-pressed', String(select.value === opt.value));
        b.onclick = () => { select.value = opt.value; select.dispatchEvent(new Event('change', { bubbles: true })); wrap.open = false; summary.focus(); };
        list.append(b);
    } if (!list.children.length)
        list.append(elem('p', 'tiny muted', 'Sin coincidencias.')); }
    input.oninput = update;
    select.addEventListener('change', update);
    wrap.addEventListener('toggle', () => { if (wrap.open) {
        if (select.disabled) {
            wrap.open = false;
            return;
        }
        input.value = '';
        update();
        const rect=summary.getBoundingClientRect(); wrap.classList.toggle('open-up', rect.bottom+300>innerHeight && rect.top>innerHeight-rect.bottom);
        input.focus({preventScroll:true});
    } });
    wrap.addEventListener('keydown', e => { if (e.key === 'Escape') {
        e.preventDefault();
        wrap.open = false;
        summary.focus();
    } });
    new MutationObserver(update).observe(select, { childList: true, subtree: true, attributes: true, attributeFilter: ['disabled'] });
    searchPickerUpdates.push(update);
    update();
}
function renderGenreOptions() { const select = $('genre'), old = select.value, q = searchText($('genreQuery').value); const genres = [...new Set([...Object.keys(genreNames), ...all().flatMap(x => x.genres || [])])].sort((a, b) => (genreNames[a] || a).localeCompare(genreNames[b] || b)); select.replaceChildren(new Option('Cualquiera', ''), ...genres.filter(g => g === old || searchText(genreNames[g] || g).includes(q)).map(g => new Option(genreNames[g] || g, g))); select.value = old; $('genreLabel').textContent = genreNames[old] || old || 'Cualquiera'; paintPicker(select, $('genreChoices'), v => { select.value = v; select.dispatchEvent(new Event('change', { bubbles: true })); }); }
function renderCountries() { const q = searchText($('countryQuery').value), select = $('countrySelect'); const matches = countryCodes.filter(c => !excludedCountries.has(c) && (searchText(countryName(c)).includes(q) || searchText(c) === q)).sort((a, b) => countryName(a).localeCompare(countryName(b), 'es')); select.replaceChildren(...matches.map(c => new Option(countryName(c), c))); $('countryAdd').disabled = !matches.length || busy || loadCount > 0; $('countryCount').textContent = excludedCountries.size ? '(' + excludedCountries.size + ')' : ''; const chips = $('countryChips'); chips.replaceChildren(); for (const c of excludedCountries) {
    const b = elem('button', 'country-chip', countryName(c) + ' ×');
    b.type = 'button';
    b.setAttribute('aria-label', 'Quitar exclusión de ' + countryName(c));
    b.disabled = busy || loadCount > 0;
    b.onclick = () => { excludedCountries.delete(c); current = null; drawVersion++; resultRender(); savePrefs(); renderCountries(); render(); };
    chips.append(b);
} paintPicker(select, $('countryChoices'), v => { if (busy || loadCount)
    return; select.value = v; $('countryAdd').click(); $('countryQuery').focus(); }, true); }
function currentConstraints() { return { runtime: filters().runtime, countries: discoveryMode === 'resume' ? [] : [...excludedCountries], warnings: [...avoidWarnings], avoidUnknown }; }
function detailPath(x) { return x.tmdbOnly ? `/api/tmdb-detail?type=${x.type}&id=${x.tmdb}` : `/api/detail?type=${x.type}&id=${x.id}`; }
async function verifiedPick(rows, forced, previous) { const f = currentConstraints(); const ordered = [...rows]; for (let i = ordered.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [ordered[i], ordered[j]] = [ordered[j], ordered[i]];
} if (forced) {
    const i = ordered.findIndex(x => L.identity(x) === L.identity(forced));
    if (i >= 0)
        ordered.unshift(...ordered.splice(i, 1));
} if (previous && ordered.length > 1) {
    const i = ordered.findIndex(x => L.identity(x) === L.identity(previous));
    if (i >= 0)
        ordered.push(...ordered.splice(i, 1));
} if (!f.runtime && !f.countries.length && !f.warnings.length && !f.avoidUnknown)
    return { item: ordered[0] || null }; let errors = 0; for (let i = 0; i < Math.min(12, ordered.length); i += 3) {
    const batch = ordered.slice(i, i + 3);
    const checks = await Promise.allSettled(batch.map(async (x) => { let extra = {}; if (!demo)
        extra = await api(detailPath(x)); const row = { ...x, ...extra, id: x.id, tmdb: x.tmdb || extra.tmdb, type: x.type, tmdbOnly: x.tmdbOnly }; return L.verifiedMetadata(row, f) && L.warningEligible(row, f) ? { item: x, extra } : null; }));
    for (const check of checks) {
        if (check.status === 'rejected')
            errors++;
        else if (check.value)
            return check.value;
    }
} return { item: null, errors }; }
async function draw(forced = null) { if (!forced && broadMode() && !busy && !loadCount) {
    if (connected && !historyReady && $('unseen').checked)
        return;
    const mode = discoveryMode, previous = current;
    busy = true;
    render();
    let found = false;
    try {
        for (let i = 0; i < 3; i++) {
            const d = await api(samplePath());
            collections[mode] = d.items;
            const p = pool().filter(x => !mainDrawn.has(L.identity(x)));
            if (p.length) {
                forced = L.pick(p);
                found = true;
                notice(d.warning && /error|parcial|fall|no se pudo/i.test(d.warning) ? d.warning : '');
                break;
            }
        }
        if (!found)
            notice('No encontramos un título elegible en estas muestras. Probá sortear otra vez o ajustar los filtros.');
    }
    catch (e) {
        notice('No se pudo consultar el catálogo: ' + e.message);
    }
    finally {
        busy = false;
        render();
    }
    if (!found)
        return;
} return drawFromPool(forced); }
async function drawFromPool(forced = null) { if (busy || loadCount)
    return; let p = pool().filter(x => !mainDrawn.has(L.identity(x))); if (!p.length) { if(!broadMode() && pool().length) {mainDrawn.clear();p=pool();} else {notice('No hay más títulos elegibles en esta muestra. Probá con otros filtros.');return;} } const alternatives = p.filter(x => !current || L.key(x) !== L.key(current)); if (alternatives.length)
    p = alternatives; let x, preExtra; const constraints = currentConstraints(); if (constraints.runtime || constraints.countries.length || constraints.warnings.length || constraints.avoidUnknown) {
    busy = true;
    render();
    notice('Verificando tus preferencias de contenido…');
    try {
        const check = await verifiedPick(p, forced, current);
        if (JSON.stringify(constraints) !== JSON.stringify(currentConstraints()) || check.item && !pool().some(v => L.identity(v) === L.identity(check.item))) {
            notice('Cambiaste los filtros. Volvé a sortear.');
            return;
        }
        x = check.item;
        preExtra = check.extra;
        if (!x) {
            notice('No encontramos un título que cumpla los filtros en esta tanda. Probá otro sorteo o ajustá los filtros.' + (check.errors ? ' Algunas fichas no pudieron verificarse.' : ''));
            return;
        }
    }
    finally {
        busy = false;
        render();
    }
    notice('');
}
else {
    x = forced && p.some(v => L.key(v) === L.key(forced)) ? forced : L.pick(p);
} if (current)
    previousMain = L.pushPrevious(previousMain, current); current = x; if(demo) MatineVideoclub.record(x,'Sorteo principal'); mainDrawn.add(L.identity(x)); blindRevealed = false; history.unshift(x); const version = ++drawVersion; resultRender(); render(); if (!demo) {
    busy = true;
    render();
    try {
        const extra = preExtra && Object.keys(preExtra).length ? preExtra : await api(detailPath(x));
        if (version === drawVersion && current) {
            current = { ...x, ...extra, id: x.id, type: x.type, tmdbOnly: x.tmdbOnly, poster: extra.poster || x.poster, fanart: extra.fanart || x.fanart, sources: x.sources };
            if (x.resume) {
                try {
                    const pr = await api('/api/progress?id=' + x.id);
                    if (version === drawVersion && current) {
                        if (!pr.next || pr.completed >= pr.aired) {
                            resumeItems = resumeItems.filter(v => L.key(v) !== L.key(x));
                            current = null;
                            notice('La serie está al día o no tiene un próximo episodio disponible. Volvé a sortear.');
                        }
                        else
                            current.resume = { ...x.resume, watched: pr.completed, aired: pr.aired, next: pr.next };
                    }
                }
                catch (e) {
                    notice('No se pudo verificar el siguiente episodio: ' + e.message);
                }
            }
            resultRender();
        }
    }
    catch (e) {
        notice('El sorteo funciona, pero no se pudo cargar la ficha: ' + e.message);
    }
    finally {
        if(version === drawVersion && current) MatineVideoclub.record(current,'Sorteo principal');
        busy = false;
        render();
    }
} }
async function syncPages(kind, gen) { const out = []; let missingIds = false; for (let page = 1; page <= 1000; page++) {
    if (gen !== syncGeneration)
        throw Error('Sesión cambió');
    const d = await api('/api/sync-part?kind=' + kind + '&page=' + page);
    out.push(...d.items);
    missingIds ||= !!d.missingIds;
    if (!d.more)
        return { items: out, missingIds };
} throw Error('Historial demasiado extenso.'); }
async function loadCatalog() {
    if (syncing || !connected)
        return;
    const gen = ++syncGeneration;
    syncing = true;
    syncError = '';
    historyReady = false;
    render();
    const errors = [];
    const valid = () => gen === syncGeneration && connected;
    const getPart = async (kind, apply) => { try {
        const d = await syncPages(kind, gen);
        if (valid())
            apply(d);
    }
    catch (e) {
        if (valid())
            errors.push(kind + ': ' + e.message);
    }
    finally {
        if (valid()) {
            sourceRender();
            render();
        }
    } };
    const previous = new Map(sources.map(s => [s.id, s]));
    const mergeLists = (incoming, kind) => { const keep = sources.filter(s => s.kind !== kind && !(kind === 'own' && s.kind === 'liked' && incoming.some(x => x.id === s.id))); for (const x of incoming) {
        const prev = previous.get(x.id);
        if (keep.some(s => s.id === x.id))
            continue;
        keep.push({ ...x, selected: prev?.selected || false, items: prev?.items });
    } sources = keep; };
    const account = api('/api/profile').then(d => { if (valid()) {
        profile = d;
        loadPreferences();
        render();
    } }).catch(e => { if (valid())
        errors.push('perfil: ' + e.message); });
    const lists = Promise.all([getPart('watchlist', d => { sources = [{ id: 'watchlist', name: 'Mi watchlist', kind: 'watchlist', selected: previous.get('watchlist')?.selected ?? true, items: d.items }, ...sources.filter(s => s.id !== 'watchlist')]; listsReady = true; }), getPart('personal', d => mergeLists(d.items, 'own')), getPart('liked', d => mergeLists(d.items, 'liked'))]);
    const watchedParts = Promise.allSettled(['movies', 'shows'].map(k => syncPages(k, gen))).then(results => { if (!valid())
        return; if (results.every(x => x.status === 'fulfilled')) {
        watched = new Set(results.flatMap(x => x.value.items));
        historyReady = true;
        if (!unseenTouched)
            $('unseen').checked = true;
        if (results.some(x => x.value.missingIds))
            errors.push('Algunos vistos no tienen ID TMDB.');
    }
    else {
        errors.push('historial: ' + results.filter(x => x.status === 'rejected').map(x => x.reason.message).join(' · '));
    } render(); });
    await Promise.all([account, lists, watchedParts, getPart('resume', d => { resumeItems = d.items; })]);
    if (!valid())
        return;
    syncing = false;
    syncError = errors.length ? 'Sincronización parcial · ' + errors.join(' · ') : '';
    sourceRender();
    render();
    if (activeGroup && !groupLoading)
        groupRender();
    setTimeout(warmSagas, 1200);
}
document.querySelectorAll('[data-mode]').forEach(b => b.addEventListener('click', () => { preset = ''; $('quickPreset').value = ''; $('presetNote').textContent = ''; chooseMode(b.dataset.mode); }));
$('days').addEventListener('change', render);
$('previousTitle').onclick = () => { if (busy || loadCount || !previousMain.length)
    return; current = previousMain.pop(); drawVersion++; blindRevealed = false; resultRender(); render(); };
$('draw').addEventListener('click', () => draw());
$('skip').addEventListener('click', () => { if (!current)
    return; excluded.add(L.key(current)); previousMain = L.pushPrevious(previousMain, current); current = null; drawVersion++; resultRender(); render(); draw(); });
$('expand').addEventListener('click', () => { expanded = !expanded; render(); });
$('clearHistory').addEventListener('click', () => { history = []; historyRender(); });
$('reset').addEventListener('click', () => { mainDrawn.clear(); preset = ''; $('quickPreset').value = ''; $('completeOnly').checked = false; onlyPreferred = false; $('subOnly').checked = false; savePrefs(); const resetYear = externalModes.has(discoveryMode) && $('catalogYear').value; $('catalogYear').value = ''; excluded.clear(); type = 'all'; unseenTouched = false; $('unseen').checked = demo || connected; $('genreQuery').value = ''; $('genre').value = ''; $('runtime').value = '0'; $('rating').value = '0'; savePrefs(); renderCountries(); document.querySelectorAll('[data-type]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.type === type))); render(); if (resetYear)
    chooseMode(discoveryMode, true); });
document.querySelectorAll('[data-type]').forEach(b => b.addEventListener('click', () => { type = b.dataset.type; if (type !== 'movie')
    $('runtime').value = '0'; document.querySelectorAll('[data-type]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); render(); }));
['genre', 'runtime', 'rating', 'unseen'].forEach(id => $(id).addEventListener('change', () => { if (id === 'unseen')
    unseenTouched = true; if (id === 'runtime' && Number($('runtime').value) > 0) {
    type = 'movie';
    document.querySelectorAll('[data-type]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.type === 'movie')));
} render(); }));
$('refresh').addEventListener('click', () => loadCatalog(true));
$('genreQuery').oninput = renderGenreOptions;
$('genre').addEventListener('change', () => { $('genreQuery').value = ''; renderGenreOptions(); $('genrePicker').open = false; $('genreLabel').focus(); });
$('genrePicker').addEventListener('toggle', () => { if ($('genrePicker').open) {
    if ($('genreQuery').disabled) {
        $('genrePicker').open = false;
        return;
    }
    $('genreQuery').value = '';
    renderGenreOptions();
    $('genreQuery').focus();
} });
$('genrePicker').addEventListener('keydown', e => { if (e.key === 'Escape') {
    $('genrePicker').open = false;
    $('genreLabel').focus();
} });
$('countryPicker').addEventListener('toggle', () => { if ($('countryPicker').open) {
    $('countryQuery').value = '';
    renderCountries();
    $('countryQuery').focus();
} });
$('countryPicker').addEventListener('keydown', e => { if (e.key === 'Escape') {
    e.preventDefault();
    $('countryPicker').open = false;
    $('countryLabel').focus();
} });
document.addEventListener('pointerdown', e => { for (const picker of document.querySelectorAll('.genre-picker[open]'))
    if (!picker.contains(e.target))
        picker.open = false; });
$('blindMode').onchange = () => { blindRevealed = false; resultRender(); historyRender(); };
$('countryQuery').oninput = renderCountries;
$('countryAdd').onclick = () => { const c = $('countrySelect').value; if (countryCodes.includes(c)) {
    excludedCountries.add(c);
    current = null;
    drawVersion++;
    resultRender();
    savePrefs();
    renderCountries();
    render();
} };
$('switchTrakt').onclick = () => { if (!configured || busy || loadCount) return; if (connected && !confirm('¿Conectar otra cuenta de Trakt?')) return; location.href = '/auth/start?switch=1'; };
$('connect').addEventListener('click', async () => { if (busy || loadCount || $('connect').disabled)
    return; if (location.protocol === 'file:' || !configured) {
    notice('Para conectar tu cuenta, configurá el servidor con un Client ID de Trakt. Consultá el README incluido en el ZIP.');
    return;
} if (connected) {
    try {
        await api('/api/logout', { method: 'POST' });
        syncGeneration++;
        syncing = false;
        syncError = '';
        profile = null;
        prefKey = '';
        savedHistoryKey = '';
        blockedMedia = [];
        $('blindMode').checked = false;
        blindRevealed = false;
        clearCloud();
        renderBlocked();
        clearExtras();
        applyTheme(readStore('random-media-guest-theme', 'tinto'));
        $('subscriptionQuery').value = '';
        $('subscriptionSelected').checked = false;
        onlyPreferred = false;
        subscriptionIds = new Set();
        excludedCountries.clear();
        renderCountries();
        room = null;
        $('roomStatus').textContent = 'Conectá Trakt y sincronizá tu historial para comenzar.';
        $('togetherResult').replaceChildren();
        listsReady = false;
        unseenTouched = false;
        generalGroupProvider = null;
        $('generalPlatform').checked = true;
        $('subOnly').checked = false;
        $('completeOnly').checked = false;
        renderSubscriptions();
        try {
            localStorage.setItem('shuffle-session-change', String(Date.now()));
        }
        catch { }
        initDemo();
        demo = false;
        restoreGuestPrefs();
        sources = [];
        watched.clear();
        resumeItems = [];
        collections = {};
        $('unseen').checked = false;
        sourceRender();
        resultRender();
        render();
        if (tmdbConfigured)
            await chooseMode('popular');
        notice('Cuenta desconectada. Para usar otra, cerrá también la sesión en Trakt antes de conectar o utilizá otro perfil del navegador.');
    }
    catch (e) {
        notice(e.message);
    }
    return;
} $('connect').disabled = true; $('connect').textContent = 'Conectando…'; location.href = '/auth/start'; });
$('importForm').addEventListener('submit', async (e) => { e.preventDefault(); if (busy || loadCount)
    return; if (!configured || location.protocol === 'file:') {
    notice('La importación real requiere configurar el Client ID en el servidor. Esta versión demo no consulta Trakt.');
    return;
} const url = $('url').value.trim(), btn = e.target.querySelector('button'); btn.disabled = true; loadCount++; render(); notice('Importando lista…'); try {
    const d = await api('/api/import', { method: 'POST', body: JSON.stringify({ url }) });
    if (demo) {
        closeGroup();
        demo = false;
        sources = [];
        resumeItems = [];
        collections = {};
        watched.clear();
        excluded.clear();
        history = [];
        current = null;
        $('unseen').checked = false;
        resultRender();
    }
    const old = sources.find(x => x.id === d.id);
    if (old) {
        old.items = d.items;
        old.selected = true;
    }
    else
        sources.push({ ...d, kind: 'import', selected: true });
    $('url').value = '';
    notice(connected ? 'Lista importada.' : 'Lista importada. Conectá tu cuenta para excluir títulos vistos.');
    sourceRender();
}
catch (e) {
    notice(e.message);
}
finally {
    btn.disabled = false;
    loadCount--;
    render();
} });
let activeGroup = null, groupItems = [], groupLoading = false, groupRequest = 0;
let collectionSequential = false; const collectionDrawn = new Set();
let collectionResult = null, collectionBusy = false, collectionRun = 0, collectionInvoker = null;
const demoGroupPosters = { 24428: 'RYMX2wcKCBAr24UyPD7xwmjaTn.jpg', 299536: '7WsyChQLEftFiDOVTGkv3hFpyyt.jpg', 299534: 'or06FN3Dka5tukK1e9sl16pB3iy.jpg', 120: '6oom5QYQ2yQTMJIbnvbkBL9cHo6.jpg', 121: '5VTN0pR8gcqV3EPUHHfMGnJYN9L.jpg', 122: 'rCzpDGLbOoPwLjy3OAm5NUPOTrC.jpg', 157336: demoPosterPaths[1], 329865: demoPosterPaths[2], 693134: demoPosterPaths[9] };
function closeGroup() { personalScan = null; partialProviderPage = false; $('platformProgress').hidden = true; $('pauseScan').hidden = true; $('retryScan').hidden = true; if ($('collectionResult').open)
    $('collectionResult').close(); collectionRun++; collectionBusy = false; groupRequest++; activeGroup = null; groupItems = []; groupLoading = false; $('groupPanel').hidden = true; if (groupTrigger)
    groupTrigger.setAttribute('aria-expanded', 'false'); groupTrigger = null; groupMore = false; $('groupList').replaceChildren(); }
function groupHistoryReady() { return demo || connected && historyReady; }
function groupCandidates(items = groupItems, unseen = $("groupUnseen").checked) { return L.collectionCandidates(items, { unseen, historyReady: groupHistoryReady() }, watched).filter(x => !isBlocked(x)); }
function isGeneralPlatform() { return activeGroup?.kind === 'platform' && $('generalPlatform').checked && tmdbConfigured && !demo; }
function updateGroupButtons() {
    $('moreTitles').hidden = !groupMore || activeGroup?.kind !== 'platform';
    $('moreTitles').disabled = groupLoading || collectionBusy;
    $('moreTitles').textContent = partialProviderPage ? 'Reintentar página' : 'Cargar más títulos';
    const can = !!activeGroup && !groupLoading && !busy && !loadCount && !collectionBusy;
    $('groupUnseen').disabled = !demo && !connected;
    const blocked = $('groupUnseen').checked && !groupHistoryReady();
    const p = groupCandidates();
    $('shuffleGroup').disabled = !can || blocked || (!p.length && !isGeneralPlatform());
    $('nextGroup').hidden = activeGroup?.kind !== 'saga';
    $('nextGroup').disabled = !can || !groupHistoryReady() || !groupCandidates(groupItems, true).length;
    $('groupEligibility').textContent = groupLoading ? 'Cargando títulos…' : blocked ? 'Historial pendiente: reintentá la sincronización o desactivá el filtro.' : !demo && !connected ? 'Conectá Trakt para excluir vistos.' : p.length + ' ' + (p.length === 1 ? 'título elegible' : 'títulos elegibles') + ' de ' + groupItems.length + ' ' + (groupItems.length === 1 ? 'cargado' : 'cargados') + '.';
    if (isGeneralPlatform() && !blocked && !groupLoading)
        $('groupEligibility').textContent += ' El sorteo también consulta nuevas páginas de la plataforma.';
    if (!p.length && !blocked && !groupLoading && !isGeneralPlatform() && groupItems.length)
        $('groupEligibility').textContent += ' No hay coincidencias con el filtro actual.';
    if ($('collectionResult').open) {
        $('previousCollection').disabled = collectionBusy || !previousModal.length;
        $('rerollCollection').disabled = !can || (collectionSequential ? !L.sequentialNext(groupItems, collectionResult, groupCandidates(groupItems,true)) : blocked || (!isGeneralPlatform() && !p.some(x => !collectionDrawn.has(L.identity(x)))));
    }
}
function demoGroup(g) { return g.items.map(x => { const match = demoItems.find(d => d.title === x.title && d.year === x.year); return { ...x, ...match, id: match?.id || 'tmdb-' + x.tmdb, poster: match?.poster || (demoGroupPosters[x.tmdb] ? 'https://image.tmdb.org/t/p/w342/' + demoGroupPosters[x.tmdb] : null), overview: match?.overview || 'Título de ejemplo de esta colección.' }; }); }
function groupRender(append = false) { const list = $('groupList'); if (!append)
    list.replaceChildren(); const shown = new Set([...list.querySelectorAll('[data-media-key]')].map(e => e.dataset.mediaKey)); groupItems.forEach((x, i) => { if (shown.has(L.identity(x)))
    return; const card = elem('div', 'group-item'), art = elem('div', 'group-poster', String(i + 1).padStart(2, '0')); if (x.poster) {
    const img = elem('img');
    img.src = x.poster;
    img.alt = '';
    img.loading = 'lazy';
    img.decoding = 'async';
    img.onerror = () => img.remove();
    art.append(img);
} card.dataset.mediaKey = L.identity(x); const seen = L.hasSeen(x, watched); const info = elem('div', 'group-info'); info.append(elem('span', 'eyebrow', activeGroup.kind === 'saga' ? `PARTE ${i + 1} · ${x.type === 'movie' ? 'PELÍCULA' : 'SERIE'}` : x.type === 'movie' ? 'PELÍCULA' : 'SERIE'), elem('strong', '', x.title), elem('small', '', `${x.year || '—'} · ${demo || connected && historyReady ? (seen ? (x.type === 'show' ? 'Empezada' : 'Vista') : 'Sin ver') : 'Sin historial verificado'}`)); if (isBlocked(x))
    info.append(elem('small', 'muted', 'No me interesa')); card.append(art, info); list.append(card); }); updateGroupButtons(); renderMarathon(); }
async function openGroup(g, trigger = groupTrigger, force = false) { if (busy || loadCount)
    return; if (!force && activeGroup && activeGroup.id === g.id && activeGroup.kind === g.kind && !$('groupPanel').hidden) {
    closeGroup();
    return;
} if (groupTrigger)
    groupTrigger.setAttribute('aria-expanded', 'false'); groupTrigger = trigger; if (trigger) {
    trigger.setAttribute('aria-expanded', 'true');
    const shelf = trigger.closest('.shelf, .group-matches, .saga-discover');
    if (shelf)
        shelf.after($('groupPanel'));
} const request = ++groupRequest; personalScan = null; partialProviderPage = false; $('platformProgress').hidden = true; $('pauseScan').hidden = true; $('retryScan').hidden = true; activeGroup = g; groupItems = []; $('groupUnseen').checked = (demo || connected) && $('unseen').checked; groupPage = 1; groupMore = false; groupLoading = true; $('groupPanel').hidden = false; $('groupTitle').textContent = g.name; $('groupTag').textContent = g.kind === 'saga' ? 'MARATÓN' : g.kind === 'director' ? 'FILMOGRAFÍA' : 'STREAMING'; $('groupSummary').textContent = g.description; $('groupList').replaceChildren(); MatineUI.skeleton($('groupList')); updateGroupButtons(); $('groupPanel').scrollIntoView({ block: 'start', behavior: 'smooth' }); try {
    let data;
    if (!configured && !tmdbConfigured) {
        if (g.dynamic)
            throw Error('Configurá Trakt y TMDB para explorar otras colecciones.');
        if (g.kind === 'platform')
            throw Error('La disponibilidad real requiere configurar TMDB y Trakt. No se simula el catálogo de las plataformas.');
        data = { items: demoGroup(g), warning: 'Datos de ejemplo; conectá Trakt para consultar tu historial real.' };
    }
    else {
        const q = g.dynamic ? `kind=${g.dynamic}&id=${g.id}` : g.kind === 'platform' ? `kind=platform&id=${g.id}` : `kind=curated&id=${g.id}`;
        if (g.kind === 'platform' && !$('generalPlatform').checked) {
            startPersonalScan(g, request);
            return;
        }
        data = g.dynamic === 'collection' && g.items?.length ? { items: g.items } : await api('/api/group?' + q);
        partialProviderPage = !!data.partial;
        if (request !== groupRequest)
            return;
        groupMore = !!data.more;
        if (demo) {
            demo = false;
            sources = [];
            watched.clear();
            resumeItems = [];
            collections = {};
            excluded.clear();
            history = [];
            current = null;
            discoveryMode = 'lists';
            $('unseen').checked = false;
            sourceRender();
            resultRender();
            render();
        }
    }
    if (request !== groupRequest)
        return;
    groupItems = g.kind === 'saga' ? [...data.items].sort((a,b) => (a.releaseDate || String(a.year || 9999)).localeCompare(b.releaseDate || String(b.year || 9999))) : data.items;
    $('groupSummary').textContent = g.description + (data.warning ? ' · ' + data.warning : '');
    groupRender();
    if (!groupItems.length)
        $('groupList').append(elem('p', 'small', 'No se encontraron títulos en esta página.'));
    if (g.kind === 'platform')
        showPlatformProgress(data);
}
catch (e) {
    if (request === groupRequest)
        $('groupList').replaceChildren(elem('p', 'small', e.message));
}
finally {
    if (request === groupRequest) {
        groupLoading = false;
        updateGroupButtons();
    }
} }
function showPlatformProgress(d) { $('platformProgress').hidden = false; $('platformProgress').textContent = `${groupItems.length} títulos cargados${d.total != null ? ' · ' + d.total.toLocaleString('es-AR') + ' resultados informados por TMDB (antes de filtrar fechas)' : ''}. ${d.partial ? 'Una parte no respondió; reintentá esta página.' : d.more ? 'Podés cargar más sin perder los anteriores.' : 'No quedan páginas en esta consulta.'}`; }
function startPersonalScan(g, request) { if (!connected)
    throw Error('Conectá Trakt o activá Modo general.'); if (!listsReady)
    throw Error('Tu watchlist todavía no está sincronizada. Reintentá Trakt o activá Modo general.'); const selected = sources.filter(x => x.kind === 'watchlist' || x.selected); if (selected.some(x => x.loading || !x.items))
    throw Error('Esperá a que terminen de cargar las listas elegidas.'); const saved = L.unique(selected), valid = saved.filter(x => /^\d{1,10}$/.test(String(x.tmdb))); personalScan = { request, g, queue: valid.slice(), total: valid.length, done: 0, missing: saved.length - valid.length, failed: [], paused: false, running: false }; $('groupList').replaceChildren(); $('groupSummary').textContent = 'Mis guardados · disponibilidad en Argentina'; scanPersonal(); }
function updateScanUI(s) { if (personalScan !== s)
    return; $('platformProgress').hidden = false; $('platformProgress').textContent = `${s.done} de ${s.total} guardados revisados · ${groupItems.length} coincidencias${s.missing ? ' · ' + s.missing + ' sin ID TMDB' : ''}${s.failed.length ? ' · ' + s.failed.length + ' consultas pendientes de reintento' : ''}${s.paused ? ' · búsqueda pausada' : s.running ? ' · verificando…' : s.queue.length ? ' · faltan revisar' : ' · revisión terminada'}.`; $('pauseScan').hidden = !s.queue.length && !s.running; $('pauseScan').textContent = s.paused ? 'Continuar búsqueda' : 'Pausar búsqueda'; $('retryScan').hidden = !s.failed.length || s.running || s.queue.length > 0; updateGroupButtons(); }
async function scanPersonal() { const s = personalScan; if (!s || s.running)
    return; s.running = true; s.paused = false; updateScanUI(s); while (personalScan === s && s.request === groupRequest && !s.paused && s.queue.length) {
    const batch = s.queue.splice(0, 8);
    try {
        const d = await api('/api/provider-matches', { method: 'POST', body: JSON.stringify({ provider: s.g.provider || s.g.id, items: batch.map(x => ({ type: x.type, tmdb: x.tmdb })) }) });
        if (personalScan !== s || s.request !== groupRequest)
            return;
        const byId = new Map(d.items.map(x => [L.identity(x), x]));
        const found = batch.filter(x => byId.has(L.identity(x))).map(x => { const detail = byId.get(L.identity(x)); return { ...x, poster: detail.poster || x.poster, fanart: detail.fanart || x.fanart, overview: detail.overview || x.overview, services: detail.services, providerIds: detail.providerIds, trailer: detail.trailer, availabilityKnown: detail.availabilityKnown }; });
        groupItems = [...new Map([...groupItems, ...found].map(x => [L.identity(x), x])).values()];
        const failed = new Set(d.failed.map(x => L.identity(x)));
        s.failed.push(...batch.filter(x => failed.has(L.identity(x))));
        s.done += batch.length;
        groupRender(true);
    }
    catch (e) {
        if (personalScan !== s)
            return;
        s.failed.push(...batch);
        s.done += batch.length;
        s.paused = true;
        $('groupSummary').textContent = 'No se pudo completar una tanda. Podés continuar o reintentar al terminar.';
    }
    updateScanUI(s);
    await new Promise(r => setTimeout(r, 120));
} if (personalScan !== s)
    return; s.running = false; updateScanUI(s); if (!groupItems.length && !s.queue.length && !s.failed.length)
    $('groupList').replaceChildren(elem('p', 'small', 'No se encontraron guardados disponibles en esta plataforma.')); }
$('pauseScan').onclick = () => { const s = personalScan; if (!s)
    return; if (s.paused) {
    s.paused = false;
    scanPersonal();
}
else {
    s.paused = true;
    updateScanUI(s);
} };
$('retryScan').onclick = () => { const s = personalScan; if (!s || s.running)
    return; s.queue = s.failed.splice(0); s.done -= s.queue.length; scanPersonal(); };
$('generalPlatform').onchange = () => { if (discoveryMode === 'group')
    chooseMode('popular'); render(); if (activeGroup?.kind === 'platform')
    openGroup(activeGroup, groupTrigger, true); };
$('moreTitles').onclick = async () => { if (!activeGroup || groupLoading || !groupMore)
    return; const request = groupRequest, g = activeGroup; groupLoading = true; updateGroupButtons(); try {
    const d = await api('/api/group?kind=platform&id=' + encodeURIComponent(g.provider || g.id) + '&page=' + (partialProviderPage ? groupPage : groupPage + 1));
    if (request !== groupRequest)
        return;
    if (!partialProviderPage)
        groupPage++;
    partialProviderPage = !!d.partial;
    groupMore = !!d.more;
    groupItems = [...new Map([...groupItems, ...d.items].map(x => [L.identity(x), x])).values()];
    $('groupSummary').textContent = g.description + ' · ' + groupItems.length + ' títulos cargados. ' + (d.warning || '');
    if (groupItems.length)
        $('groupList').querySelectorAll(':scope > p').forEach(e => e.remove());
    groupRender(true);
    showPlatformProgress(d);
}
catch (e) {
    if (request === groupRequest)
        $('groupSummary').textContent = e.message;
}
finally {
    if (request === groupRequest) {
        groupLoading = false;
        updateGroupButtons();
    }
} };
function renderCollectionResult(x) {
    const body = $('collectionResultBody');
    body.replaceChildren();
    if (!x) {
        MatineUI.skeleton(body);
        return;
    }
    const art = elem('div', 'collection-result-poster');
    art.append(elem('span', 'poster-placeholder', '✧'));
    if (x.poster) {
        const im = elem('img');
        im.src = x.poster;
        im.alt = 'Póster de ' + x.title;
        im.onerror = () => im.remove();
        art.append(im);
    }
    const copy = elem('div', 'collection-result-copy');
    copy.append(elem('div', 'eyebrow', [x.type === 'movie' ? 'PELÍCULA' : 'SERIE', x.year, x.runtime ? x.runtime + ' min' : '', x.rating ? '★ ' + Number(x.rating).toFixed(1) : ''].filter(Boolean).join(' · ')), elem('h3', '', x.title));
    appendResultActions(copy, x);
    copy.append(elem('p', 'synopsis', x.overview || 'Sin sinopsis disponible.'));
    if (groupHistoryReady())
        copy.append(elem('p', 'small result-history-label', L.hasSeen(x, watched) ? (x.type === 'show' ? 'Ya empezaste esta serie' : 'Ya viste esta película') : 'Sin ver según el historial' + (demo ? ' de ejemplo' : '')));
    if (!demo && (x.tmdb || x.id)) {
        const link = elem('a', 'result-external', x.tmdbOnly ? 'Ver en TMDB ↗' : 'Ver en Trakt ↗');
        link.href = x.tmdbOnly ? 'https://www.themoviedb.org/' + (x.type === 'movie' ? 'movie' : 'tv') + '/' + encodeURIComponent(x.tmdb) : 'https://app.trakt.tv/' + (x.type === 'movie' ? 'movies' : 'shows') + '/' + encodeURIComponent(x.slug || x.id);
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        copy.append(link);
    }
    body.append(art, copy);
}
async function useGroup(next = false, again = false) {
    if (!activeGroup || groupLoading || busy || loadCount || collectionBusy)
        return;
    if (!$(`collectionResult`).open) { collectionSequential = next; collectionDrawn.clear(); }
    next = collectionSequential;
    const unseen = next || $('groupUnseen').checked;
    if (unseen && !groupHistoryReady())
        return;
    const dialog = $('collectionResult'), request = groupRequest, run = ++collectionRun, g = activeGroup;
    const valid = () => request === groupRequest && run === collectionRun && dialog.open;
    if (!dialog.open) {
        previousModal = [];
        collectionResult = null;
        collectionInvoker = document.activeElement;
        $('collectionResultTitle').textContent = next ? 'Siguiente pendiente' : 'Tu elección';
        $('collectionResultKicker').textContent = next ? 'EN ORDEN DE ESTRENO' : 'EL AZAR DECIDIÓ';
        $('rerollCollection').textContent = next ? 'Siguiente →' : 'Otro título';
        $('collectionResultSource').textContent = g.name + (g.kind === 'platform' ? ($('generalPlatform').checked ? ' · Catálogo general' : ' · Mis guardados') : '');
        renderCollectionResult(null);
        dialog.showModal();
        document.body.classList.add('collection-dialog-open');
    }
    collectionBusy = true;
    $('collectionResultBody').setAttribute('aria-busy', 'true');
    $('collectionResultStatus').textContent = 'Buscando un título…';
    updateGroupButtons();
    try {
        let items = groupItems, warning = '';
        if (!next && isGeneralPlatform()) {
            try {
                const d = await api('/api/sample?' + new URLSearchParams({ provider: String(g.provider || g.id), type: 'all' }));
                if (!valid())
                    return;
                items = [...groupItems, ...d.items];
                warning = d.warning || '';
            }
            catch (e) {
                if (!valid())
                    return;
                warning = 'No se pudo ampliar el catálogo. Usamos los títulos ya cargados.';
            }
        }
        if (!valid())
            return;
        const p = groupCandidates(items, unseen);
        const x = next ? L.sequentialNext(groupItems, collectionResult, p) : L.collectionPick(p.filter(x => !collectionDrawn.has(L.identity(x))), again ? collectionResult : null);
        if (!x) {
            $('collectionResultStatus').textContent = unseen && !groupHistoryReady() ? 'Historial no disponible. Cerrá y revisá el filtro.' : 'No hay otro título elegible. Podés cerrar y ajustar el filtro o cargar más títulos.';
            return;
        }
        if (collectionResult)
            previousModal = L.pushPrevious(previousModal, collectionResult);
        collectionResult = x; if (!next) MatineVideoclub.record(x,'Colecciones'); collectionDrawn.add(L.identity(x));
        history.unshift(x);
        historyRender();
        renderCollectionResult(x);
        $('collectionResultStatus').textContent = warning || ' ';
        if (!demo) {
            try {
                const extra = await api(x.tmdbOnly ? '/api/tmdb-detail?' + new URLSearchParams({ type: x.type, id: x.tmdb }) : '/api/detail?' + new URLSearchParams({ type: x.type, id: x.id }));
                if (!valid())
                    return;
                collectionResult = { ...x, ...extra, id: x.id, type: x.type, tmdbOnly: x.tmdbOnly, poster: extra.poster || x.poster, fanart: extra.fanart || x.fanart };
                renderCollectionResult(collectionResult);
            }
            catch (e) {
                if (valid())
                    $('collectionResultStatus').textContent = (warning ? warning + ' ' : '') + 'No se pudo cargar la ficha completa. La elección sigue siendo válida.';
            }
        }
    }
    catch (e) {
        if (valid())
            $('collectionResultStatus').textContent = 'No se pudo completar el sorteo. Volvé a intentar. ' + e.message;
    }
    finally {
        if (valid()) {
            collectionBusy = false;
            $('collectionResultBody').setAttribute('aria-busy', 'false');
            updateGroupButtons();
        }
    }
}
$('groupUnseen').onchange = updateGroupButtons;
$('rerollCollection').onclick = () => useGroup(false, true);
$('previousCollection').onclick = () => { if (collectionBusy || !previousModal.length)
    return; collectionResult = previousModal.pop(); collectionRun++; renderCollectionResult(collectionResult); $('collectionResultStatus').textContent = 'Título anterior recuperado.'; updateGroupButtons(); };
$('closeCollectionResult').onclick = $('doneCollection').onclick = () => $('collectionResult').close();
$('collectionResult').addEventListener('close', () => { collectionRun++; collectionBusy = false; collectionResult = null; document.body.classList.remove('collection-dialog-open'); $('collectionResultBody').setAttribute('aria-busy', 'false'); updateGroupButtons(); if (collectionInvoker?.isConnected && !collectionInvoker.disabled)
    collectionInvoker.focus({ preventScroll: true });
else if (groupTrigger?.isConnected)
    groupTrigger.focus({ preventScroll: true }); collectionInvoker = null; });
function themedProgress(bar, item) {
    const name = String(item.name || item.title || '').toLowerCase();
    const genres = JSON.stringify(item.genres || []).toLowerCase();
    const themes = [ [/harry potter|fantastic beasts|animales fantásticos/, '⚡', '#d9b56a'], [/star wars|star trek/, '✦', '#88b8f6'], [/lord of the rings|señor de los anillos|hobbit/, '💍', '#d4aa63'], [/jurassic/, '🦕', '#92c98f'], [/spider.man|hombre araña/, '🕸️', '#ed9096'], [/marvel|avengers|vengadores/, '★', '#ed9096'], [/pirat/, '⚓', '#84cbd2'], [/fast.*furious|rápidos|misi.n imposible|mission impossible/, '⚡', '#e8b17b'], [/navidad|christmas|grinch|klaus/, '❄️', '#8dcbb2'], [/resident evil/, '☣', '#c85b60'], [/dolittle/, '🐾', '#a5bfcb'], [/halloween|scream|alien/, '🎃', '#e8a16c'] ];
    const match = themes.find(([re]) => re.test(name));
    const fallback = /horror|terror/.test(genres) ? ['☾','#d0a1e7'] : /romance/.test(genres) ? ['♥','#e5a2bb'] : /science|ficción|sci-fi/.test(genres) ? ['✦','#88b8f6'] : /animation|animación/.test(genres) ? ['✿','#a9d6a2'] : ['🎬','var(--accent)'];
    const [symbol, color] = match ? match.slice(1) : fallback;
    const wrapper = elem('div', 'themed-progress'); wrapper.style.setProperty('--progress-color', color);
    const icon = elem('span', 'progress-symbol', symbol); icon.setAttribute('aria-hidden','true');
    icon.style.left = Math.max(0, Math.min(100, bar.max ? 100 * bar.value / bar.max : 0)) + '%';
    const visual = elem('div','progress-visual'), fill = elem('div','progress-fill'); visual.setAttribute('aria-hidden','true'); visual.append(fill); wrapper.style.setProperty('--progress-percent', icon.style.left); wrapper.append(bar, visual, icon); if (item.image || item.poster) MatineUI.applyPalette(wrapper, item.image || item.poster); return wrapper;
}
function shelfCard(g, id, dynamic = false) { const b = elem('button', 'shelf-card ' + g.kind); b.style.background = g.gradient || 'linear-gradient(130deg,#29385d,#453d72)'; const art = elem('div', 'shelf-art'); if (g.image) {
    const img = elem('img', g.kind === 'platform' ? 'provider-logo' : 'featured-art');
    img.loading = 'lazy';
    img.src = g.image;
    img.alt = '';
    img.onerror = () => img.remove();
    art.append(img);
}
else
    for (const x of (g.items || []).slice(0, 3)) {
        const poster = demoGroupPosters[x.tmdb];
        if (poster) {
            const img = elem('img');
            img.loading = 'lazy';
            img.src = 'https://image.tmdb.org/t/p/w342/' + poster;
            img.alt = '';
            img.onerror = () => img.remove();
            art.append(img);
        }
    } if (!art.children.length)
    art.append(elem('span', 'shelf-placeholder', g.kind === 'director' ? '◉' : g.kind === 'platform' ? '▣' : '▤')); const copy = elem('div', 'shelf-copy'); copy.append(elem('strong', '', g.name), elem('small', '', g.kind === 'platform' ? 'Argentina · disponibilidad variable' : g.id === 'haunting' ? 'Historias independientes · selección manual' : dynamic ? 'Sugerencia de TMDB' : g.kind === 'saga' ? (g.items?.some(x => x.type === 'show') ? 'Películas y/o series · selección editorial' : 'Saga · orden de estreno') : 'Filmografía')); b.append(art, copy); b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', 'groupPanel'); b.onclick = () => openGroup(g, b); b.dataset.groupId = String(g.id); $(id).append(b); }
let sagaBusy = false, sagaPrevious = null, sagaRun = 0, sagaAccount = -1, sagaWasReady = false;
let sagaPool = [], sagaSeedOrder = [], sagaSeedOffset = 0, sagaShown = new Set(), sagaWarm = false, sagaJob = null, sagaWarning = '';
function sagaReset() { sagaPool = []; sagaSeedOrder = []; sagaSeedOffset = 0; sagaShown.clear(); sagaWarm = false; sagaJob = null; sagaWarning = ''; }
function nextSagaSeeds() { if (!sagaSeedOrder.length) {
    sagaSeedOrder = [...watched].filter(k => /^movie:tmdb-\d+$/.test(k)).map(k => k.split('-')[1]);
    for (let i = sagaSeedOrder.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [sagaSeedOrder[i], sagaSeedOrder[j]] = [sagaSeedOrder[j], sagaSeedOrder[i]];
    }
} const seeds = sagaSeedOrder.slice(sagaSeedOffset, sagaSeedOffset + 16); sagaSeedOffset += 16; return seeds; }
function eligibleSagas(mode) { return L.sagaCandidates(sagaPool, mode, watched, demo || connected && historyReady).filter(g => !sagaShown.has(String(g.id))); }
async function refillSagas(mode = 'any') { if (sagaJob)
    return sagaJob; const account = syncGeneration, run = sagaRun; const verified = demo || connected && historyReady; const job = (async () => { let d; if (demo)
    d = { items: ShuffleGroups.filter(g => g.kind === 'saga' && g.items.every(x => x.type === 'movie')).map(g => ({ ...g, items: demoGroup(g) })) };
else {
    const seeds = verified && mode !== 'new' ? nextSagaSeeds() : [];
    if (mode === 'continue' && !seeds.length)
        return;
    d = await api('/api/discover-sagas', { method: 'POST', body: JSON.stringify({ mode, seeds }) });
} if (account !== syncGeneration || run !== sagaRun)
    return; sagaPool = L.mergeSagaPool(sagaPool, d.items); sagaWarning = d.warning || ''; })(); sagaJob = job; try {
    await job;
}
finally {
    if (sagaJob === job)
        sagaJob = null;
} }
async function warmSagas() { if (sagaWarm || demo || !tmdbConfigured || syncing || connected && !historyReady)
    return; sagaWarm = true; try {
    await refillSagas();
}
catch { } if (!sagaBusy)
    updateSagaDiscovery(); }
function updateSagaDiscovery() {
    const verified = demo || connected && historyReady, select = $('sagaPreference');
    if (sagaAccount !== syncGeneration || sagaWasReady && !verified) {
        sagaAccount = syncGeneration;
        sagaRun++;
        sagaReset();
        sagaBusy = false;
        sagaPrevious = null;
        $('sagaSuggestion').hidden = true;
        $('sagaSuggestion').replaceChildren();
        $('sagaDiscoverStatus').textContent = '';
    }
    sagaWasReady = verified;
    for (const option of select.options)
        option.disabled = option.value !== 'any' && !verified;
    if (!verified && select.value !== 'any')
        select.value = 'any';
    $('sagaDiscoverHint').textContent = demo ? 'Probá con el historial de ejemplo.' : verified ? 'Empezá o retomá una saga.' : 'Conectá y sincronizá Trakt para distinguir sagas nuevas y pendientes.';
    $('discoverSaga').disabled = sagaBusy || busy || loadCount > 0 || !demo && !tmdbConfigured;
    $('discoverSaga').textContent = sagaBusy ? 'Buscando una saga…' : sagaPrevious ? 'Otra colección' : 'Descubrir colección';
    select.disabled = sagaBusy; const again = $('sagaSuggestion').querySelector('.saga-local-actions .primary'); if (again) again.disabled = $('discoverSaga').disabled;
}
function showSagaSuggestion(g) { const box = $('sagaSuggestion'); box.replaceChildren(); box.hidden = false; const art = elem('div', 'saga-preview-art', '🎬'); if (g.image) {
    const img = elem('img');
    img.src = g.image;
    img.alt = '';
    img.onerror = () => img.remove();
    art.append(img);
} const text = elem('div', 'saga-preview-copy'); const p = g.progress; text.append(elem('span', 'eyebrow', p.state === 'continue' ? 'RETOMÁ ESTA HISTORIA' : p.state === 'new' ? 'UNA NUEVA MARATÓN' : 'COLECCIÓN PARA DESCUBRIR'), elem('h3', '', g.name), elem('p', 'small muted', p.seen === null ? `${p.total} títulos · historial no verificado` : `${p.seen} de ${p.total} títulos vistos o empezados · ${p.pending} pendientes`)); if (p.seen !== null) {
    const progress = elem('progress', 'resume-progress');
    progress.value = p.seen;
    progress.max = p.total;
    progress.setAttribute('aria-label', 'Progreso de la saga');
    text.append(themedProgress(progress, g));
    if (p.next)
        text.append(elem('p', 'small', `Siguiente: ${p.next.title}`));
} const btn = elem('button', 'secondary', 'Ver títulos de la colección'); btn.type = 'button'; btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'groupPanel'); btn.onclick = () => openGroup(g, btn); const actions = elem('div', 'saga-local-actions'); actions.append(btn); text.append(actions); box.append(art, text); }
async function selectSaga() { if (sagaBusy || busy || loadCount)
    return; const mode = $('sagaPreference').value, account = syncGeneration, run = sagaRun, valid = () => account === syncGeneration && run === sagaRun; const status = $('sagaDiscoverStatus'); sagaBusy = true; updateSagaDiscovery(); try {
    let candidates = eligibleSagas(mode);
    if (!candidates.length) {
        status.textContent = 'Ampliando las colecciones disponibles…';
        for (let i = 0; i < 3; i++) {
            await refillSagas(mode);
            if (!valid())
                return;
            candidates = eligibleSagas(mode);
            if (candidates.length || demo)
                break;
        }
    }
    if (!valid())
        return;
    const g = L.pick(candidates);
    if (!g) {
        status.textContent = 'No encontramos más colecciones nuevas por ahora. Probá otro modo o volvé más tarde.' + (sagaWarning ? ' ' + sagaWarning : '');
        return;
    }
    if (groupTrigger && $('sagaSuggestion').contains(groupTrigger))
        closeGroup();
    sagaPrevious = g.id;
    sagaShown.add(String(g.id));
    showSagaSuggestion(g);
    status.textContent = sagaWarning || '';
}
catch (e) {
    if (valid())
        status.textContent = 'No se pudieron cargar más colecciones: ' + e.message + ' Las colecciones anteriores se conservan.';
}
finally {
    if (valid()) {
        sagaBusy = false;
        updateSagaDiscovery();
    }
} }
$('discoverSaga').onclick = () => selectSaga();
if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => { if (entries.some(e => e.isIntersecting))
        warmSagas(); }, { rootMargin: '400px' });
    observer.observe($('sagaDiscoverTitle'));
}
$('sagaPreference').onchange = () => { sagaShown.clear(); sagaPrevious = null; if (groupTrigger && $('sagaSuggestion').contains(groupTrigger))
    closeGroup(); $('sagaSuggestion').hidden = true; $('sagaSuggestion').replaceChildren(); $('sagaDiscoverStatus').textContent = ''; updateSagaDiscovery(); };
let providers = [], providerExpanded = false;
const browseSections = {
    sagas: { shelf:'sagaShelf', button:'moreSagaGroups', source:'sagaShelfSource', label:'sagas', page:0, generation:0, busy:false },
    directors: { shelf:'directorShelf', button:'moreDirectorGroups', source:'directorShelfSource', label:'directores', page:0, generation:0, busy:false }
};
function setBrowseActions() { for (const section of Object.values(browseSections)) $(section.button).hidden = true; }
function buildShelves() { for (const [kind, id] of [['saga', 'sagaShelf'], ['director', 'directorShelf'], ['platform', 'platformShelf']]) {
    for (const g of ShuffleGroups.filter(x => x.kind === kind && (kind !== 'saga' || x.items.every(v => v.type === 'movie')))) shelfCard(g, id);
} }
async function browseSection(key, reset = false) {
    const section = browseSections[key], shelf = $(section.shelf), button = $(section.button), status = $(section.source);
    if (section.busy && !reset) return;
    const generation = ++section.generation;
    const genre = $('browseGenre').value, sort = $('browseSort').value;
    const source = sort === 'top' ? 'películas mejor valoradas (mínimo 300 votos)' : 'películas populares (mínimo 30 votos)';
    if (reset) { section.page = 0; shelf.replaceChildren(); shelf.scrollLeft = 0; }
    section.busy = true; button.hidden = false; button.disabled = true; button.textContent = 'Buscando ' + section.label + '…'; shelf.setAttribute('aria-busy','true');
    status.textContent = 'Consultando TMDB…';
    try {
        let added = 0, more = true;
        // Skip duplicate-only pages, but cap each interaction at three requests.
        for (let attempt = 0; attempt < 3 && more && !added; attempt++) {
            const page = section.page + 1;
            const d = await api('/api/browse-groups?' + new URLSearchParams({page:String(page),genre,sort,kind:key}));
            if (generation !== section.generation) return;
            shelf.querySelector('.shelf-empty')?.remove();
            const seen = new Set(Array.from(shelf.querySelectorAll('[data-group-id]'), x => x.dataset.groupId));
            for (const g of d[key] || []) if (!seen.has(String(g.id))) { shelfCard(g,section.shelf,true); seen.add(String(g.id)); added++; }
            section.page = page; more = !!d.more;
        }
        const count = shelf.querySelectorAll('[data-group-id]').length;
        status.textContent = `${count} ${section.label} · Sugerencias de TMDB a partir de ${source}.` + (!more ? ' No hay más páginas disponibles.' : !added ? ' No hubo nuevas sugerencias en estas páginas.' : '');
        if (!count) shelf.replaceChildren(elem('p','small shelf-empty','No encontramos coincidencias. Probá otro género u orden.'));
        button.hidden = !more;
    } catch (e) {
        if (generation !== section.generation) return;
        status.textContent = 'No se pudo actualizar esta sección. Reintentá. ' + e.message;
        button.hidden = false;
    } finally {
        if (generation === section.generation) { section.busy = false; button.disabled = false; button.textContent = 'Descubrir más ' + section.label; shelf.setAttribute('aria-busy','false'); }
    }
}
async function browse() {
    if (!tmdbConfigured) { $('browseStatus').textContent = 'Selecciones de ejemplo; el catálogo dinámico requiere TMDB.'; setBrowseActions(); return; }
    if (activeGroup?.kind !== 'platform') closeGroup();
    $('browseStatus').textContent = 'Sugerencias de TMDB · cada sección se actualiza por separado.';
    await Promise.all([browseSection('sagas',true),browseSection('directors',true)]);
}
function renderProviders() { if (activeGroup?.kind === 'platform')
    closeGroup(); const q = $('providerQuery').value.toLocaleLowerCase().trim(), matches = providers.filter(x => x.name.toLocaleLowerCase().includes(q)); $('platformShelf').replaceChildren(); for (const g of matches.slice(0, providerExpanded || q ? matches.length : 12))
    shelfCard(g, 'platformShelf', true); $('providerCount').textContent = matches.length + ' plataformas'; $('moreProviders').hidden = !!q || matches.length <= 12; $('moreProviders').textContent = providerExpanded ? 'Ver menos' : 'Ver todas (' + matches.length + ')'; }
async function loadFeatured() { if (!tmdbConfigured) {
    $('browseStatus').textContent = 'Modo demo · selecciones de ejemplo de Matiné, no recomendaciones en vivo.'; setBrowseActions();
    MatineOnboarding.ready();
    return;
} $('platformShelf').replaceChildren(); $('shelfStatus').textContent = 'Descubrí nuevas historias.'; await Promise.all([browse(true), api('/api/providers').then(d => { providers = d.items; renderProviders(); renderSubscriptions(); if (d.warning)
        $('providerCount').textContent += ' · ' + d.warning; }).catch(e => { $('providerCount').textContent = 'No se pudo cargar el directorio: ' + e.message; })]); }
$('moreSagaGroups').onclick = () => browseSection('sagas');
$('moreDirectorGroups').onclick = () => browseSection('directors');
$('browseGenre').onchange = () => browse(true);
$('browseSort').onchange = () => browse(true);
$('providerQuery').oninput = renderProviders;
$('moreProviders').onclick = () => { providerExpanded = !providerExpanded; renderProviders(); };
$('retrySync').onclick = () => loadCatalog();
document.querySelectorAll('[data-list-nav]').forEach(a => a.onclick = () => chooseMode('lists'));
window.addEventListener('storage', e => { if (e.key === 'shuffle-session-change')
    location.reload(); });
$('closeGroup').onclick = () => { const trigger = groupTrigger; closeGroup(); trigger?.focus(); };
$('nextGroup').onclick = () => useGroup(true);
$('shuffleGroup').onclick = () => useGroup();
$('groupSearch').onsubmit = async (e) => { e.preventDefault(); const list = $('groupMatches'); if (groupTrigger && list.contains(groupTrigger))
    closeGroup(); list.replaceChildren(); if (!tmdbConfigured) {
    list.textContent = 'Configurá TMDB_READ_TOKEN en el servidor para buscar otras sagas o directores.';
    return;
} const kind = $('groupKind').value, q = $('groupQuery').value.trim(); list.textContent = 'Buscando…'; try {
    const data = await api('/api/group-search?kind=' + kind + '&q=' + encodeURIComponent(q));
    list.replaceChildren();
    for (const hit of data.items) {
        const b = elem('button', 'search-hit visual-search-hit');
        b.type = 'button';
        const art = elem('span', 'search-hit-art');
        if (hit.image) {
            const img = elem('img');
            img.src = hit.image;
            img.alt = '';
            img.loading = 'lazy';
            img.onerror = () => img.remove();
            art.append(img);
        }
        const text = elem('span', 'search-hit-copy');
        text.append(elem('strong', '', hit.name), elem('small', '', hit.detail || 'Colección'));
        b.append(art, text);
        b.setAttribute('aria-expanded', 'false');
        b.setAttribute('aria-controls', 'groupPanel');
        b.onclick = () => openGroup({ id: hit.id, name: hit.name, kind: kind === 'collection' ? 'saga' : 'director', dynamic: kind, image: hit.image, description: kind === 'collection' ? 'Orden de estreno según TMDB' : 'Películas con crédito de dirección según TMDB' }, b);
        list.append(b);
    }
    if (!list.children.length)
        list.textContent = 'No se encontraron coincidencias.';
}
catch (e) {
    list.textContent = e.message;
} };
buildShelves();
renderCountries();
renderSubscriptions();
for (let y = new Date().getFullYear(); y >= 1870; y--)
    $('catalogYear').append(new Option(String(y), String(y)));
$('catalogYear').onchange = () => { if (externalModes.has(discoveryMode))
    chooseMode(discoveryMode, true); };
$('toggleFilters').onclick = () => { const open = $('toggleFilters').getAttribute('aria-expanded') === 'true'; $('toggleFilters').setAttribute('aria-expanded', String(!open)); $('toggleFilters').textContent = open ? 'Mostrar filtros' : 'Ocultar filtros'; $('filterBody').classList.toggle('mobile-open', !open); };
function loadPreferences() { if (!profile?.username)
    return; const key = 'shuffle8:' + profile.username.toLowerCase(); if (prefKey === key)
    return; prefKey = key; savedHistoryKey = key + ':history'; const p = readStore(key, {}); setMusicService(p.musicService); setWarningPrefs(p); applyTheme(p.theme); setNationalPrefs({ ...p, nationalCountry: 'AR' }); subscriptionIds = new Set((Array.isArray(p.subs) ? p.subs : []).filter(x => /^\d+$/.test(String(x))).map(String)); excludedCountries = new Set((Array.isArray(p.countries) ? p.countries : []).filter(c => countryCodes.includes(c))); renderCountries(); $('completeOnly').checked = !!p.complete; onlyPreferred = !!p.only; $('subOnly').checked = onlyPreferred && subscriptionIds.size > 0; history = readStore(savedHistoryKey, []); if (!Array.isArray(history))
    history = []; blockedMedia = validBlocked(p.blocked); renderBlocked(); renderSubscriptions(); cloudAccount = ''; cloudRevision = null; cloudConflict = false; cloudLast = ''; if (cloudConfigured)
    loadCloud(); }
function persistHistory() { if (savedHistoryKey && connected && profile) {
    store(savedHistoryKey, mediaSummary(history, 50));
    queueCloud();
} else if (!connected && !demo) store('matine:guest-history', mediaSummary(history, 50)); }
function savePrefs() { if (prefKey && connected && profile) {
    store(prefKey, preferenceData());
    queueCloud();
} else if (!connected && !demo) store('matine:guest-prefs', preferenceData());
$('prefStatus').textContent = prefKey ? 'Preferencias guardadas para esta cuenta en este navegador.' : 'Preferencias guardadas en este navegador.'; }
function updatePreferenceControls() { $('quickPreset').disabled = busy || loadCount > 0; const allowed = broadMode() && subscriptionIds.size > 0; $('subOnly').disabled = !allowed; $('subOnly').checked = allowed && onlyPreferred; $('subFilterHint').textContent = !subscriptionIds.size ? 'Elegí servicios en Mi espacio' : !broadMode() ? 'Disponible en Explorar (catálogo general)' : subscriptionIds.size + ' servicios seleccionados · Argentina'; updateRoomControls(); }
function renderSubscriptions() { const box = $('subscriptionList'); if (!box)
    return; box.replaceChildren(); $('prefAccount').textContent = profile ? 'Preferencias de @' + profile.username + ' en este navegador.' : 'Preferencias de este navegador.'; const list = typeof providers !== 'undefined' && providers.length ? providers : ShuffleGroups.filter(x => x.kind === 'platform').map(x => ({ ...x, id: String(x.provider) })); const q = searchText($('subscriptionQuery').value); const matches = list.filter(p => (!$('subscriptionSelected').checked || subscriptionIds.has(String(p.id))) && searchText(p.name).includes(q)); $('subscriptionCount').textContent = subscriptionIds.size + ' seleccionadas · ' + matches.length + ' resultados'; for (const p of matches) {
    const label = elem('label', 'subscription-option');
    const c = elem('input');
    c.type = 'checkbox';
    c.checked = subscriptionIds.has(String(p.id));
    c.setAttribute('aria-label', p.name);
    c.onchange = () => { if (c.checked) {
        if (subscriptionIds.size >= 20) {
            c.checked = false;
            $('prefStatus').textContent = 'Podés seleccionar hasta 20 servicios.';
            return;
        }
        subscriptionIds.add(String(p.id));
    }
    else
        subscriptionIds.delete(String(p.id)); if (!subscriptionIds.size) {
        $('subOnly').checked = false;
        onlyPreferred = false;
    } savePrefs(); $('subscriptionCount').textContent = subscriptionIds.size + ' seleccionadas · ' + matches.length + ' resultados'; if ($('subscriptionSelected').checked && !c.checked) {
        label.remove();
        $('subscriptionCount').textContent = subscriptionIds.size + ' seleccionadas · ' + box.children.length + ' resultados';
        if (!box.children.length)
            box.append(elem('p', 'small muted', 'No hay plataformas seleccionadas que coincidan.'));
    } render(); };
    const logo = elem('span', 'subscription-logo', p.name.slice(0, 1));
    if (p.image) {
        const img = elem('img');
        img.src = p.image;
        img.alt = '';
        img.loading = 'lazy';
        img.decoding = 'async';
        img.onerror = () => img.remove();
        logo.append(img);
    }
    label.append(logo, elem('span', 'subscription-name', p.name), c);
    box.append(label);
} if (!matches.length)
    box.append(elem('p', 'small muted', 'No encontramos plataformas con esos filtros.')); }
$('subscriptionQuery').oninput = renderSubscriptions;
$('subscriptionSelected').onchange = renderSubscriptions;
const validThemes = MatineThemes.map(t=>t.id);
function applyTheme(t) { visualTheme = validThemes.includes(t) ? t : 'tinto'; document.documentElement.dataset.theme = visualTheme; $('themeSelect').value = visualTheme; MatineGuide.markTheme($('themeChoices'), visualTheme); const meta = document.querySelector('meta[name="theme-color"]'); if (meta) meta.content = MatineThemes.find(x=>x.id===visualTheme).bg; }
function chooseTheme(t) { applyTheme(t); if (!connected) store('random-media-guest-theme', visualTheme); savePrefs(); }
MatineGuide.mountThemes($('themeSelect'), $('themeChoices'), chooseTheme);
$('themeSelect').onchange = () => chooseTheme($('themeSelect').value);
function setMusicService(v) { $('musicService').value = ['spotify','tidal','youtube'].includes(v) ? v : 'spotify'; }
$('musicService').onchange = () => { savePrefs(); resultRender(); };
function preferenceData() { return { musicService: $('musicService').value, avoidWarnings: [...avoidWarnings], avoidUnknown, nationalCountry, nationalGoal, blocked: blockedMedia, subs: [...subscriptionIds], complete: $('completeOnly').checked, only: onlyPreferred, countries: [...excludedCountries], theme: visualTheme }; }
$('exportPrefs').onclick = () => { const blob = new Blob([JSON.stringify({ format: 'shuffle-preferences-v1', ...preferenceData() }, null, 2)], { type: 'application/json' }); const url = URL.createObjectURL(blob); const a = elem('a'); a.href = url; a.download = 'shuffle-preferencias.json'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); $('backupStatus').textContent = 'Archivo generado. Guardalo en un lugar seguro.'; };
$('importPrefs').onclick = () => { $('prefFile').click(); };
$('prefFile').onchange = async () => { const f = $('prefFile').files[0]; $('prefFile').value = ''; if (!f)
    return; const account = prefKey; try {
    if (f.size > 20000)
        throw Error('El archivo es demasiado grande.');
    const p = JSON.parse(await f.text());
    if (p.format !== 'shuffle-preferences-v1' || !Array.isArray(p.subs) || p.subs.length > 20 || p.subs.some(x => !/^\d{1,10}$/.test(String(x))) || !Array.isArray(p.countries) || p.countries.some(x => !countryCodes.includes(x)) || !validThemes.includes(p.theme) || typeof p.complete !== 'boolean' || typeof p.only !== 'boolean')
        throw Error('El archivo no contiene preferencias válidas de Matiné.');
    if (account !== prefKey)
        throw Error('La cuenta cambió. Volvé a importar.');
    if (!confirm('¿Reemplazar las preferencias actuales por las del archivo?'))
        return;
    subscriptionIds = new Set(p.subs.map(String));
    excludedCountries = new Set(p.countries);
    $('completeOnly').checked = p.complete;
    onlyPreferred = p.only && subscriptionIds.size > 0;
    applyTheme(p.theme);
    setMusicService(p.musicService);
    setNationalPrefs(p);
    setWarningPrefs(p);
    if (Array.isArray(p.blocked))
        blockedMedia = validBlocked(p.blocked);
    renderBlocked();
    savePrefs();
    renderSubscriptions();
    renderCountries();
    render();
    $('backupStatus').textContent = 'Preferencias importadas.';
}
catch (e) {
    $('backupStatus').textContent = 'No se pudo importar: ' + e.message;
} };
$('completeOnly').onchange = () => { savePrefs(); render(); };
$('subOnly').onchange = () => { onlyPreferred = $('subOnly').checked; savePrefs(); render(); if (broadMode())
    chooseMode('popular', true); };
$('goLists').onclick = () => { goView('roulette'); chooseMode('lists'); $('roulette').scrollIntoView({ block: 'start' }); };
$('quickPreset').onchange = async () => { const v = $('quickPreset').value; preset = v; $('presetNote').textContent = ''; if (['forgotten', 'recommended'].includes(v)) {
    if (!connected && !demo) {
        $('presetNote').textContent = 'Conectá Trakt para usar esta opción.';
        return;
    }
    await chooseMode(v, true);
    if (v === 'forgotten') {
        $('unseen').checked = true;
        render();
        $('presetNote').textContent = 'Solo títulos con fecha de guardado conocida, de hace al menos 6 meses.';
    }
    return;
} await chooseMode('popular', true); if (preset !== v)
    return; if (genreNames[v] || v === 'cry') {
    $('genre').value = v === 'cry' ? 'drama' : v;
} if (v === 'short') {
    type = 'movie';
    $('runtime').value = '90';
    document.querySelectorAll('[data-type]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.type === 'movie')));
} if (v === 'classics' && connected)
    $('unseen').checked = true; if (broadMode())
    await chooseMode('popular', true);
else
    render(); $('presetNote').textContent = v === 'cry' ? 'Selección de dramas; el tono puede variar.' : ''; };
function appendContentWarnings(copy, x, { blind = false } = {}) {
    const host = elem('section', 'warning-host compact-warnings');
    copy.append(host);
    function display(w) {
        host.replaceChildren();
        const labels = Array.isArray(w?.labels) ? w.labels : [], signals = w?.status === 'signals' && labels.length > 0;
        const row = elem('div', 'warning-chip-row');
        host.append(row);
        const label = elem('span', 'warning-caption', signals ? 'Posibles avisos:' : w?.status === 'no-signals' ? 'Sin etiquetas de aviso' : 'Avisos sin confirmar');
        row.append(label);
        if (signals) {
            for (const name of labels.slice(0, 3)) {
                const chip = elem('span', 'warning-tag', name);
                row.append(chip);
            }
            if (labels.length > 3) {
                const d = elem('details', 'warning-more'), sum = elem('summary', 'warning-tag', '+' + (labels.length - 3) + ' avisos');
                const list = elem('div', 'warning-more-list');
                for (const name of labels.slice(3))
                    list.append(elem('span', 'warning-tag', name));
                d.append(sum, list);
                row.append(d);
            }
        }
        const info = elem('span', 'warning-note', signals ? 'Indicios TMDB, no confirmación.' : 'No garantiza ausencia de contenido sensible.');
        if (x.type === 'show')
            info.textContent += ' No verifica episodios individuales.';
        if (demo)
            info.textContent += ' Ejemplo.';
        host.append(info);
        if (!demo && !blind) {
            const link = elem('a', 'warning-link', 'Ver avisos ↗');
            link.href = 'https://www.doesthedogdie.com/';
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
            row.append(link);
        }
        return row;
    }
    const row = display(x.contentWarnings);
    if (!demo && !x.contentWarnings && (x.tmdb || x.id)) {
        const btn = elem('button', 'textbutton', 'Consultar etiquetas');
        btn.type = 'button';
        row.append(btn);
        btn.onclick = async () => { btn.disabled = true; btn.textContent = 'Consultando…'; try {
            const d = await api(x.tmdb ? `/api/tmdb-detail?type=${x.type}&id=${encodeURIComponent(x.tmdb)}` : detailPath(x));
            display(d.contentWarnings);
        }
        catch {
            const retry = display(null);
            retry.append(btn);
            btn.disabled = false;
            btn.textContent = 'Reintentar';
        } };
    }
}
function appendResultActions(copy, x) { appendContentWarnings(copy, x); const actions = elem('div', 'result-actions'); const music = {spotify:['Spotify','https://open.spotify.com/search/'],tidal:['TIDAL','https://tidal.com/search?q='],youtube:['YouTube Music','https://music.youtube.com/search?q=']}[$('musicService').value] || ['Spotify','https://open.spotify.com/search/']; const soundtrack = elem('a', 'secondary soundtrack-link', '♫ Soundtrack · '+music[0]+' ↗'); soundtrack.href = music[1] + encodeURIComponent([x.originalTitle || x.title, x.year, 'soundtrack'].filter(Boolean).join(' ')); soundtrack.target = '_blank'; soundtrack.rel = 'noopener noreferrer'; soundtrack.title = 'Buscar álbumes y playlists; no necesariamente oficiales'; actions.append(soundtrack); let availability = null; if (x.availabilityKnown) {
    const p = elem('div', 'availability-line');
    const where = elem('span', 'availability-label', 'Dónde ver');
    const region = elem('sup', 'region-code', 'AR');
    region.setAttribute('aria-label', 'Argentina');
    where.append(region);
    p.append(where);
    if (!x.services?.length)
        p.append(elem('span', 'tiny muted', 'Sin disponibilidad informada'));
    else
        for (const a of x.services) {
            const tag = elem('span', 'service-tag');
            if (a.logo) {
                const img = elem('img');
                img.src = a.logo;
                img.alt = '';
                img.onerror = () => img.remove();
                tag.append(img);
            }
            tag.append(document.createTextNode(a.name));
            p.append(tag);
        }
    availability = p;
} if (x.trailer) {
    const a = elem('a', 'secondary', 'Ver tráiler ↗');
    a.href = x.trailer;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    actions.append(a);
} if (connected && !demo && x.id) {
    const b = elem('button', 'secondary', '+ Mi watchlist');
    b.type = 'button';
    b.onclick = async () => { b.disabled = true; b.textContent = 'Guardando…'; try {
        const r = await api('/api/watchlist-add', { method: 'POST', body: JSON.stringify({ type: x.type, kind: x.tmdbOnly ? 'tmdb' : 'trakt', id: x.tmdbOnly ? x.tmdb : x.id }) });
        b.textContent = r.existing ? 'Ya estaba guardado' : 'Guardado ✓';
        const w = sources.find(s => s.kind === 'watchlist');
        if (w && Array.isArray(w.items) && !w.items.some(y => L.identity(y) === L.identity(x)))
            w.items.push({ ...x, listedAt: new Date().toISOString() });
        sourceRender();
    }
    catch (e) {
        b.textContent = 'Reintentar guardar';
        b.disabled = false;
        notice(e.message);
    } };
    actions.append(b);
} const hide = elem('button', 'secondary', isBlocked(x) ? 'No recomendado ✓' : 'No me interesa'); hide.type = 'button'; hide.disabled = isBlocked(x) || connected && !profile; hide.onclick = () => { if (blockedMedia.length >= 200) {
    notice('Alcanzaste el límite de 200 descartes permanentes. Recuperá alguno en Mi espacio.');
    return;
} if (!isBlocked(x))
    blockedMedia.push(...mediaSummary([x], 1)); savePrefs(); renderBlocked(); hide.textContent = 'No recomendado ✓'; hide.disabled = true; render(); }; actions.append(hide); if (actions.children.length)
    copy.append(actions); if (availability)
    copy.append(availability); }
function renderMarathon() { const d = $('marathonPlan'); d.hidden = activeGroup?.kind !== 'saga' || groupItems.some(x => x.type === 'show'); if (d.hidden)
    return; const box = $('marathonDays'); box.replaceChildren(); const eligible = groupHistoryReady() ? groupItems.filter(x => !L.hasSeen(x, watched)) : groupItems; const n = Number($('marathonRate').value) || 1; for (let i = 0; i < eligible.length; i += n) {
    const chunk = eligible.slice(i, i + n);
    box.append(elem('p', 'small', `Día ${Math.floor(i / n) + 1}: ${chunk.map(x => x.title).join(' · ')}`));
} }
$('marathonRate').onchange = renderMarathon;
let installEvent = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvent = e; $('installApp').hidden = false; });
$('installApp').onclick = async () => { if (!installEvent)
    return; await installEvent.prompt(); installEvent = null; $('installApp').hidden = true; };
$('installHelp').onclick = () => { $('installInstructions').hidden = !$('installInstructions').hidden; };
if (location.protocol === 'https:' && 'serviceWorker' in navigator)
    navigator.serviceWorker.register('/sw.js').catch(() => { });
function updateRoomControls() { const ready = connected && historyReady && profile && !demo; $('createRoom').disabled = !ready || roomBusy; $('joinRoom').disabled = !ready || roomBusy || !/^([A-F0-9]{12})$/.test($('roomCode').value.trim().toUpperCase()); $('roomCode').disabled = !ready || roomBusy; if (ready && !room && $('roomStatus').textContent === 'Conectá Trakt y sincronizá tu historial para comenzar.') $('roomStatus').textContent = 'Creá una sala o ingresá un código.'; $('drawTogether').hidden = !room; $('drawTogether').disabled = !room || !ready || roomBusy; $('leaveRoom').hidden = !room; }
$('roomCode').oninput = () => { $('roomCode').value = $('roomCode').value.toUpperCase().replace(/[^A-F0-9]/g, ''); updateRoomControls(); };
$('roomCode').onkeydown = e => { if (e.key === 'Enter' && !$('joinRoom').disabled)
    roomAction('join'); };
async function roomAction(action) { if (roomBusy)
    return; roomBusy = true; updateRoomControls(); try {
    const d = await api('/api/room', { method: 'POST', body: JSON.stringify({ action, code: action === 'join' ? $('roomCode').value.trim().toUpperCase() : room?.code }) });
    if (room?.code !== d.code) {
        $('matchList').replaceChildren();
        $('matchStatus').textContent = '';
        $('matchDraw').hidden = true;
    }
    room = d.code ? d : null;
    $('roomStatus').textContent = room ? `Sala ${room.code} · ${room.count}/2 participantes · vence en 30 minutos.` : 'Saliste de la sala.';
    if (!room) {
        $('togetherResult').replaceChildren();
        $('matchList').replaceChildren();
        $('matchStatus').textContent = '';
        $('matchDraw').hidden = true;
    }
}
catch (e) {
    $('roomStatus').textContent = e.message;
}
finally {
    roomBusy = false;
    updateRoomControls();
} }
$('createRoom').onclick = () => roomAction('create');
$('joinRoom').onclick = () => roomAction('join');
$('leaveRoom').onclick = () => roomAction('leave');
$('drawTogether').onclick = async () => { if (!room || roomBusy)
    return; roomBusy = true; updateRoomControls(); $('roomStatus').textContent = 'Buscando algo nuevo para los dos…'; try {
    const d = await api('/api/room', { method: 'POST', body: JSON.stringify({ action: 'draw', code: room.code }) });
    const box = $('togetherResult');
    box.replaceChildren();
    const x = d.item;
    const c = elem('div', 'together-card');
    if (x.poster) {
        const i = elem('img');
        i.src = x.poster;
        i.alt = 'Póster de ' + x.title;
        c.append(i);
    }
    const copy = elem('div');
    copy.append(elem('h3', '', x.title), elem('p', 'small', x.overview || 'Sin sinopsis disponible.'));
    appendResultActions(copy, x);
    c.append(copy);
    box.append(c);
    $('roomStatus').textContent = d.missing ? 'Elección compartida · hay títulos sin ID TMDB en los historiales, podrían faltar coincidencias.' : 'Elección compartida · no vista según ambos historiales al entrar en la sala.';
}
catch (e) {
    $('roomStatus').textContent = e.message;
}
finally {
    roomBusy = false;
    updateRoomControls();
} };
// v9: local and optional cloud preferences, private insights, shared voting.
function mediaSummary(rows, max) { return rows.slice(0, max).map(x => ({ type: x.type, id: x.id, tmdb: x.tmdb, title: String(x.title || '').slice(0, 160), year: x.year })); }
function validBlocked(rows) { return Array.isArray(rows) ? mediaSummary(rows.filter(x => x && ['movie', 'show'].includes(x.type) && x.id != null), 200) : []; }
function renderBlocked() { const b = $('blockedTitles'); b.replaceChildren(); if (!blockedMedia.length)
    b.append(elem('p', 'small muted', 'Todavía no hay títulos descartados permanentemente.')); for (const x of blockedMedia) {
    const row = elem('div', 'extra-row');
    row.append(elem('span', '', x.title + (x.year ? ' · ' + x.year : '')));
    const a = elem('button', 'secondary', 'Recuperar');
    a.onclick = () => { blockedMedia = blockedMedia.filter(y => L.identity(y) !== L.identity(x)); savePrefs(); renderBlocked(); render(); };
    row.append(a);
    b.append(row);
} }
function clearCloud() { clearTimeout(cloudTimer); cloudAccount = ''; cloudRevision = null; cloudLast = ''; cloudDirty = false; cloudConflict = false; $('cloudStatus').textContent = 'Preferencias locales. Conectá Trakt para sincronizar.'; }
function cloudData() { return { ...preferenceData(), history: mediaSummary(history, 50) }; }
function queueCloud() { if (!cloudConfigured || !prefKey || cloudAccount !== prefKey || cloudRevision === null || cloudConflict)
    return; const d = JSON.stringify(cloudData()); if (d === cloudLast)
    return; cloudDirty = true; clearTimeout(cloudTimer); cloudTimer = setTimeout(flushCloud, 700); }
async function flushCloud() { if (cloudBusy || !cloudDirty || cloudConflict || !cloudConfigured || !connected || cloudAccount !== prefKey)
    return; const account = prefKey, rev = cloudRevision, data = cloudData(); cloudDirty = false; cloudBusy = true; try {
    const d = await api('/api/preferences', { method: 'POST', body: JSON.stringify({ revision: rev, data }) });
    if (account !== prefKey || !connected)
        return;
    cloudRevision = d.revision;
    cloudLast = JSON.stringify(data);
    $('cloudStatus').textContent = 'Preferencias sincronizadas entre dispositivos.';
}
catch (e) {
    if (account === prefKey) {
        cloudConflict = true;
        $('cloudStatus').textContent = e.message + ' · Los cambios siguen guardados localmente. Sincronizá manualmente.';
    }
}
finally {
    cloudBusy = false;
    if (account === prefKey)
        queueCloud();
} }
async function loadCloud(manual = false) { if (!cloudConfigured || !connected || !prefKey) {
    $('cloudStatus').textContent = 'Sin base de datos configurada o sin cuenta. Tus preferencias siguen en este navegador.';
    return;
} if (cloudBusy)
    return; const account = prefKey; cloudBusy = true; clearTimeout(cloudTimer); $('cloudStatus').textContent = 'Consultando preferencias guardadas…'; try {
    const d = await api('/api/preferences');
    if (account !== prefKey || !connected)
        return;
    if (d.data) {
        if (manual && !confirm('¿Recuperar las preferencias de la nube? Se reemplazarán las preferencias locales de esta cuenta.')) {
            $('cloudStatus').textContent = 'Sincronización cancelada; se conservaron los datos locales.';
            return;
        }
        const p = d.data;
        setMusicService(p.musicService);
        setWarningPrefs(p);
        setNationalPrefs({ nationalCountry, nationalGoal: p.nationalGoal ?? nationalGoal });
        subscriptionIds = new Set(p.subs || []);
        excludedCountries = new Set((p.countries || []).filter(c => countryCodes.includes(c)));
        blockedMedia = validBlocked(p.blocked);
        history = Array.isArray(p.history) ? p.history : [];
        applyTheme(p.theme);
        $('completeOnly').checked = !!p.complete;
        onlyPreferred = !!p.only;
        store(prefKey, preferenceData());
        store(savedHistoryKey, history);
        renderCountries();
        renderBlocked();
        renderSubscriptions();
    }
    cloudAccount = account;
    cloudRevision = d.revision;
    cloudConflict = false;
    cloudDirty = false;
    cloudLast = d.data ? JSON.stringify(cloudData()) : '';
    $('cloudStatus').textContent = d.data ? 'Preferencias recuperadas de tu cuenta.' : 'Primera sincronización: se copiarán las preferencias de este navegador.';
    render();
}
catch (e) {
    if (account === prefKey)
        $('cloudStatus').textContent = e.message + ' · Preferencias locales disponibles.';
}
finally {
    cloudBusy = false;
    if (account === prefKey)
        queueCloud();
} }
$('cloudRetry').onclick = () => loadCloud(true);
function clearExtras() { mainDrawn.clear(); $('nationalMode').value='national'; RandomSeasonal.resetAccount(); setWarningPrefs({}); clearNewAccount(); if (typeof clearTitleSearch === 'function')
    clearTitleSearch(); $('passport').hidden = true; $('passportStamps').replaceChildren(); nationalAutoAccount = ''; nationalRun++; nationalBusy = false; nationalData = null; $('activityCountryStatus').textContent=''; MatineExperience.member({profile:null,connected:false,demo:false,stats:null}); resetNationalLibrary(); nationalLast = null; nationalDrawn.clear(); setNationalPrefs({}); $('nationalStatus').textContent = ''; $('nationalResult').hidden = true; $('nationalResult').replaceChildren(); for (const id of ['insights', 'challengeList', 'agendaList', 'matchList'])
    $(id).replaceChildren(); for (const id of ['insightsStatus', 'agendaStatus', 'matchStatus'])
    $(id).textContent = ''; $('matchDraw').hidden = true; }
function metric(box, label, value) { RandomPresentation.metric(box, label, value); }
function renderInsights(d) { renderPassport(d); nationalData = d; MatineExperience.member({profile,connected,demo,stats:d}); MatineVideoclub.refresh(); renderNational(); RandomPresentation.insights($('insights'), $('challengeList'), d, genreNames, countryName); }
function setNationalPrefs(p) { const n = L.nationalPreferences(p, countryCodes), changed = nationalCountry !== n.country; nationalCountry = n.country; if (changed) {
    resetNationalLibrary();
    nationalRun++;
    nationalBusy = false;
    nationalLast = null; nationalDrawn.clear();
    $('nationalResult').hidden = true;
    $('nationalResult').replaceChildren();
    $('nationalStatus').textContent = '';
    queueMicrotask(() => { if ($('nationalCinema').getBoundingClientRect().top < innerHeight + 150)
        loadNationalPreview(); });
} nationalGoal = n.goal; $('nationalCountry').value = nationalCountry; renderNational(); }
function renderNational() {
    if (nationalAuthState !== connected) {
        nationalAuthState = connected;
        $('nationalUnseen').checked = connected;
    }
    const ar = nationalCountry === 'AR';
    $('activityCountry').value = nationalCountry;
    const localExample = demo && location.protocol === 'file:' && nationalCountry === 'AR';
    const count = localExample ? 100 : connected && nationalData ? Number(nationalData.countries?.[nationalCountry] || 0) : null;
    const total = localExample ? 9100 : nationalTotals.get(nationalCountry) ?? null;
    const progress = L.nationalCatalogueProgress(count, total);
    const format = n => n.toLocaleString('es-AR');
    $('nationalTitle').textContent = ar ? 'Orgullo argentino' : 'Cine de ' + countryName(nationalCountry);
    RandomPresentation.applyCountry($('nationalCinema'), nationalCountry);
    $('nationalCinema').querySelector('.national-tagline').textContent = ar ? 'Nuestras historias. Nuestro cine.' : 'Descubrí el mundo a través de sus historias.';
    if ($('nationalFlag').dataset.flag !== nationalCountry) {
        $('nationalFlag').replaceChildren(RandomPresentation.flagIcon(nationalCountry));
        $('nationalFlag').dataset.flag = nationalCountry;
    }
    $('nationalStars').hidden = !ar;
    $('nationalHistoryTab').hidden = !ar;
    $('nationalDirectorsTab').hidden = !ar;
    const bar = $('nationalProgress');
    const hint = $('nationalHint');
    const hasComparison = progress.remaining !== null && $('nationalMode').value === 'national';
    $('nationalProgressHeading').textContent = connected ? 'TU RECORRIDO' : 'EL CATÁLOGO';
    $('nationalCount').textContent = total !== null ? format(total) : nationalCatalogueErrors.has(nationalCountry) ? 'No disponible' : 'Por descubrir';
    $('nationalRemainingLabel').textContent = total !== null ? 'películas registradas en TMDB · estimación' : nationalCatalogueErrors.has(nationalCountry) ? 'No pudimos consultar el catálogo. Reintentá.' : tmdbConfigured ? 'Consultando el catálogo…' : 'Catálogo no disponible';
    bar.hidden = !hasComparison || total === 0;
    bar.max = total > 0 ? total : 1;
    bar.value = hasComparison ? Math.min(count, total) : 0;
    $('nationalSeen').textContent = count === null ? '' : format(count) + ' vistas';
    $('nationalTotal').textContent = hasComparison ? '≈ ' + format(progress.remaining) + ' por descubrir' : '';
    $('nationalMilestone').textContent = localExample ? 'Demo · cifras ficticias' : !connected ? 'Conectá Trakt para conocer tu avance.' : count === null ? 'Tu historial todavía no está disponible.' : total === null ? (nationalCatalogueErrors.has(nationalCountry) ? 'No pudimos consultar el catálogo. Reintentá.' : 'Consultando el catálogo…') : progress.remaining === 0 ? 'El catálogo sigue creciendo.' : '';
    hint.hidden = !hasComparison;
    hint.textContent = 'Estimación · catálogo TMDB sin verificar + país de Trakt';
    hint.title = 'Los catálogos pueden diferir por coproducciones o datos faltantes.';
    $('nationalRefresh').disabled = nationalBusy || (!connected && !tmdbConfigured);
    $('openNationalActivity').hidden = !connected;
    $('nationalUnseen').disabled = !connected && !demo;
    $('nationalUnseen').title = !connected && !demo ? 'Conectá Trakt para excluir vistas' : '';
    if (!connected && !demo) $('nationalUnseen').checked = false;
    $('nationalRefresh').textContent = connected ? 'Actualizar progreso' : 'Actualizar catálogo';
    $('nationalDraw').textContent = nationalBusy ? 'Buscando…' : nationalLast ? 'Otra película' : 'Descubrir una película';
    renderNationalWatched();
    $('nationalDraw').disabled = nationalBusy || !demo && !tmdbConfigured;
    if (connected && prefKey && !syncing && !nationalBusy && !nationalData && nationalAutoAccount !== prefKey && !$('nationalCinema').hidden && $('nationalCinema').getBoundingClientRect().top < innerHeight + 200) {
        nationalAutoAccount = prefKey;
        queueMicrotask(() => $('nationalRefresh').click());
    }
}
for (const c of [...countryCodes].sort((a, b) => countryName(a).localeCompare(countryName(b), 'es')))
    { $('nationalCountry').append(new Option(countryName(c), c)); $('activityCountry').append(new Option(countryName(c), c)); }
setNationalPrefs({});
enhanceSearchSelect('nationalCountry', 'Buscar país');
$('activityCountry').onchange=()=>{ $('nationalCountry').value=$('activityCountry').value; $('nationalCountry').dispatchEvent(new Event('change')); loadNationalPreview(true); };
$('activityNationalLink').onclick=()=>{goView('roulette');$('nationalCinema').scrollIntoView({block:'start'});};
$('openNationalActivity').onclick=()=>{goView('mySpace');MatineGuide.selectProfile('activity');$('countryActivity').open=true;$('countryActivity').scrollIntoView({block:'start'});loadNationalPreview(true);};
$('nationalMode').onchange = () => { nationalTotals.delete(nationalCountry); $('nationalCountry').dispatchEvent(new Event('change')); };
$('nationalCountry').onchange = () => { nationalCountry = $('nationalCountry').value; nationalRun++; nationalBusy = false; nationalLast = null; nationalDrawn.clear(); $('nationalResult').hidden = true; $('nationalResult').replaceChildren(); $('nationalStatus').textContent = ''; savePrefs(); renderNational(); resetNationalLibrary(); };
$('nationalRefresh').onclick = async () => {
    if (nationalBusy) return;
    natPreviewCountry = '';
    await loadNationalPreview(true);
    if (!connected || nationalBusy) return; const run = ++nationalRun, key = prefKey; nationalBusy = true; renderNational(); $('activityCountryStatus').textContent = 'Consultando historial…'; try {
    const d = await api('/api/insights');
    if (run !== nationalRun || key !== prefKey || !connected)
        return;
    nationalData = d;
    MatineExperience.member({profile,connected,demo,stats:d}); MatineVideoclub.refresh();
    $('activityCountryStatus').textContent = '';
}
catch (e) {
    if (run === nationalRun)
        $('activityCountryStatus').textContent = e.message;
}
finally {
    if (run === nationalRun) {
        nationalBusy = false;
        renderNational();
    }
} };
if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => { if (entries.some(e => e.isIntersecting) && connected && prefKey && nationalAutoAccount !== prefKey && !nationalBusy && !nationalData) {
        nationalAutoAccount = prefKey;
        $('nationalRefresh').click();
    } }, { rootMargin: '200px' }).observe($('nationalCinema'));
}
$('nationalDraw').onclick = async () => { if (nationalBusy)
    return; const unseen = $('nationalUnseen').checked; if (unseen && !demo && (!connected || !historyReady)) {
    $('nationalStatus').textContent = 'Conectá y sincronizá Trakt o desactivá el filtro de vistos.';
    return;
} const run = ++nationalRun, account = syncGeneration, country = nationalCountry, valid = () => run === nationalRun && account === syncGeneration && country === nationalCountry; nationalBusy = true; renderNational(); $('nationalStatus').textContent = 'Buscando cine de ' + countryName(country) + '…'; try {
    let x = null;
    for (let i = 0; i < 3 && !x; i++) {
        const d = demo && !tmdbConfigured ? { items: country === 'AR' && $('nationalMode').value === 'national' ? [{ type: 'movie', id: 'demo-ar1', title: 'El secreto de sus ojos', year: 2009, overview: 'Una investigación del pasado vuelve a abrirse.', countries: ['AR'] }, { type: 'movie', id: 'demo-ar2', title: 'Relatos salvajes', year: 2014, overview: 'Seis historias de situaciones extremas.', countries: ['AR'] }] : [] } : await api('/api/national?' + new URLSearchParams({country, mode:$('nationalMode').value}));
        if (!valid())
            return;
        x = L.pick(d.items.filter(y => !isBlocked(y) && (!unseen || !L.hasSeen(y, watched)) && !nationalDrawn.has(L.identity(y))));
    }
    if (!x) {
        $('nationalStatus').textContent = 'No encontramos otro título verificado en estas páginas. Probá otra vez o cambiá el tipo de producción.';
        return;
    }
    nationalLast = L.identity(x); nationalDrawn.add(nationalLast); MatineVideoclub.record(x,'Cine por país');
    MatineUI.discoveryCard($('nationalResult'),x,{card:nationalCard,open:(item,trigger)=>openTitleDetail(item,trigger),after:appendContentWarnings});
    history.unshift(x);
    historyRender();
    $('nationalStatus').textContent = '';
}
catch (e) {
    if (valid())
        $('nationalStatus').textContent = e.message;
}
finally {
    if (valid()) {
        nationalBusy = false;
        renderNational();
    }
} };
$('loadInsights').onclick = async () => { if (!connected) {
    $('insightsStatus').textContent = 'Conectá Trakt para ver tus estadísticas.';
    return;
} const key = prefKey, b = $('loadInsights'); b.disabled = true; $('insightsStatus').textContent = 'Consultando tu historial…'; try {
    const d = await api('/api/insights');
    if (key !== prefKey || !connected)
        return;
    renderInsights(d);
    $('insightsStatus').textContent = '';
}
catch (e) {
    if (key === prefKey)
        $('insightsStatus').textContent = e.message;
}
finally {
    b.disabled = false;
} };
$('memberRefresh').onclick = async () => {
    const button = $('memberRefresh'), account = prefKey;
    if (!connected || $('loadInsights').disabled || button.dataset.busy === 'true') return;
    button.dataset.busy = 'true'; button.disabled = true;
    try { await $('loadInsights').onclick(); if (account === prefKey && $('insightsStatus').textContent) $('memberStatus').textContent = $('insightsStatus').textContent; }
    finally { delete button.dataset.busy; button.disabled = !connected; }
};
$('loadAgenda').onclick = async () => { if (!connected) {
    $('agendaStatus').textContent = 'Conectá Trakt para consultar tu agenda.';
    return;
} const key = prefKey, b = $('loadAgenda'); b.disabled = true; $('agendaStatus').textContent = 'Consultando próximos estrenos…'; try {
    const d = await api('/api/agenda');
    if (key !== prefKey || !connected)
        return;
    RandomPresentation.agenda($('agendaList'), d.items, (x, button) => openTitleDetail(x, button), tmdbConfigured ? items => api('/api/agenda-art', { method: 'POST', body: JSON.stringify({ items }) }) : null);
    $('agendaStatus').textContent = (d.partial ? 'Agenda parcial. ' : '') + (d.items.length ? d.items.length + ' próximos estrenos · fechas de Trakt' : 'No hay estrenos informados en los próximos 30 días.');
}
catch (e) {
    if (key === prefKey)
        $('agendaStatus').textContent = e.message;
}
finally {
    b.disabled = false;
} };
let matchBusy = false;
async function matchRequest(action, likes) { if (matchBusy)
    return; if (!room) {
    $('matchStatus').textContent = 'Creá una sala o unite a una antes de votar.';
    return;
} const code = room.code, account = prefKey; matchBusy = true; $('matchStart').disabled = true; $('matchStatus').textContent = 'Consultando votación…'; try {
    const d = await api('/api/match', { method: 'POST', body: JSON.stringify({ action, code, likes }) });
    if (code !== room?.code || account !== prefKey)
        return;
    const list = $('matchList');
    list.replaceChildren();
    const votes = new Set(d.own);
    for (const x of d.deck) {
        const key = x.type + ':' + x.tmdb, row = elem('label', 'match-option'), check = elem('input');
        check.type = 'checkbox';
        check.checked = votes.has(key);
        check.onchange = () => check.checked ? votes.add(key) : votes.delete(key);
        if (x.poster) {
            const img = elem('img');
            img.src = x.poster;
            img.alt = '';
            img.loading = 'lazy';
            img.onerror = () => img.remove();
            row.append(img);
        }
        row.append(elem('span', '', x.title), check);
        list.append(row);
    }
    const btn = elem('button', 'secondary', 'Enviar mis votos');
    btn.onclick = () => matchRequest('vote', [...votes]);
    list.append(btn);
    $('matchStatus').textContent = d.ready ? `${d.count} coincidencias · ambos votos recibidos.` : d.submitted ? 'Votos enviados. Consultá de nuevo cuando la otra persona termine.' : 'Elegí los títulos que te interesan y enviá tus votos.';
    $('matchDraw').hidden = !(d.ready && d.count);
    if (d.item) {
        const card = elem('div', 'insight-card');
        card.append(elem('strong', '', 'El azar eligió: ' + d.item.title));
        list.prepend(card);
    }
}
catch (e) {
    $('matchStatus').textContent = e.message;
}
finally {
    matchBusy = false;
    $('matchStart').disabled = false;
} }
$('matchStart').onclick = () => matchRequest('start');
$('matchDraw').onclick = () => matchRequest('draw');
enhanceSearchSelect('catalogYear', 'Año de estreno');
enhanceSearchSelect('browseGenre', 'Género de colecciones');
// Standalone title search and detail view: does not mutate the main draw.
let titleSearchRun = 0, titleDetailRun = 0, titleSearchPage = 0, titleSearchQuery = '', titleSearchType = 'all', titleSearchBusy = false, titleSearchAbort = null, titleDetailAbort = null, titleSearchRows = [];
const titleDialog = $('titleDetails');
let titleReturnFocus = null;
function clearTitleSearch() { titleSearchRun++; titleDetailRun++; titleSearchAbort?.abort(); titleDetailAbort?.abort(); titleSearchBusy = false; titleSearchRows = []; $('titleSearchResults').replaceChildren(); $('titleSearchStatus').textContent = ''; $('titleSearchMore').hidden = true; $('titleQuery').value = ''; if (titleDialog.open)
    titleDialog.close(); }
function renderTitleSearch() { const box = $('titleSearchResults'); box.replaceChildren(); for (const x of titleSearchRows) {
    const b = elem('button', 'title-search-card');
    b.type = 'button';
    const art = elem('div', 'title-search-art');
    if (x.poster) {
        const img = elem('img');
        img.src = x.poster;
        img.alt = '';
        img.loading = 'lazy';
        img.onerror = () => img.remove();
        art.append(img);
    }
    else
        art.textContent = 'Sin póster';
    const copy = elem('div', 'title-search-copy');
    copy.append(elem('strong', '', x.title), elem('span', 'small muted', `${x.type === 'movie' ? 'Película' : 'Serie'} · ${x.year || 'Año sin informar'}`));
    if (connected && historyReady && !demo && L.hasSeen(x, watched))
        copy.append(elem('span', 'tiny', '✓ ' + (x.type === 'movie' ? 'Vista' : 'Empezada')));
    b.append(art, copy);
    b.onclick = () => openTitleDetail(x, b);
    box.append(b);
} }
async function titleSearch(more = false) { const q = $('titleQuery').value.trim(), kind = $('titleType').value; if (!more && q.length < 2) {
    $('titleSearchStatus').textContent = 'Escribí al menos dos caracteres.';
    return;
} if (more && titleSearchBusy)
    return; const run = ++titleSearchRun; titleSearchAbort?.abort(); const abort = new AbortController(); titleSearchAbort = abort; titleSearchBusy = true; const btn = $('titleSearchMore'); btn.disabled = true; if (!more) {
    titleSearchRows = [];
    titleSearchPage = 0;
    titleSearchQuery = q;
    titleSearchType = kind;
    renderTitleSearch();
    btn.hidden = true;
} $('titleSearchStatus').textContent = 'Buscando títulos…'; try {
    let d;
    if (demo && !tmdbConfigured) {
        const norm = x => String(x).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
        d = { items: demoItems.filter(x => (titleSearchType === 'all' || x.type === titleSearchType) && norm(x.title).includes(norm(titleSearchQuery))), page: 1, more: false };
    }
    else {
        const r = await fetch('/api/title-search?' + new URLSearchParams({ q: titleSearchQuery, type: titleSearchType, page: String(titleSearchPage + 1) }), { signal: abort.signal });
        const payload = await r.json();
        if (!r.ok)
            throw Error(payload.error || 'No se pudo buscar.');
        d = payload;
    }
    if (run !== titleSearchRun)
        return;
    titleSearchPage = d.page;
    titleSearchRows = [...new Map([...titleSearchRows, ...d.items].map(x => [L.identity(x), x])).values()];
    renderTitleSearch();
    $('titleSearchStatus').textContent = titleSearchRows.length ? `${titleSearchRows.length} resultados${demo && !tmdbConfigured ? ' · datos de ejemplo' : ''}` : 'No encontramos títulos. Probá con otro nombre.';
    btn.hidden = !d.more;
}
catch (e) {
    if (run === titleSearchRun && e.name !== 'AbortError')
        $('titleSearchStatus').textContent = 'No se pudo buscar: ' + e.message;
}
finally {
    if (run === titleSearchRun) {
        titleSearchBusy = false;
        btn.disabled = false;
    }
} }
$('titleSearchForm').onsubmit = e => { e.preventDefault(); titleSearch(); };
$('titleType').onchange = () => { if ($('titleQuery').value.trim().length >= 2)
    titleSearch(); };
$('titleSearchMore').onclick = () => titleSearch(true);
function renderTitleDetail(x, loading = false) { const box = $('titleDetailBody'); box.replaceChildren(); $('titleDetailHeading').textContent = x.title; const head = elem('div', 'title-detail-media'); if (x.poster) {
    const img = elem('img');
    img.src = x.poster;
    img.alt = 'Póster de ' + x.title;
    img.onerror = () => img.remove();
    head.append(img);
} const copy = elem('div', 'title-detail-copy'); copy.append(elem('p', 'meta', [x.type === 'movie' ? 'PELÍCULA' : 'SERIE', x.year, x.runtime ? x.runtime + ' min' : '', x.rating ? '★ ' + Number(x.rating).toFixed(1) : ''].filter(Boolean).join(' · '))); if (x.originalTitle && x.originalTitle !== x.title)
    copy.append(elem('p', 'small muted', x.originalTitle)); if (x.genres?.length)
    copy.append(elem('p', 'small', x.genres.map(g => genreNames[g] || g).join(' · '))); if (x.directors?.length)
    copy.append(elem('p', 'small', 'Dirección: ' + x.directors.join(', '))); if (x.cast?.length)
    copy.append(elem('p', 'small', 'Reparto: ' + x.cast.join(', '))); if (connected && !demo && historyReady && L.hasSeen(x, watched))
    copy.append(elem('p', 'small', '✓ ' + (x.type === 'movie' ? 'Ya la viste' : 'Serie empezada'))); copy.append(elem('p', '', x.overview || 'Sin sinopsis disponible.')); head.append(copy); box.append(head); if (loading) {
    box.append(elem('p', 'small muted', 'Cargando disponibilidad y avisos…')); MatineUI.skeleton(box);
    return;
} appendResultActions(box, x); if (x.tmdb) {
    const link = elem('a', 'warning-link', 'Ver ficha en TMDB ↗');
    link.href = 'https://www.themoviedb.org/' + (x.type === 'movie' ? 'movie' : 'tv') + '/' + x.tmdb;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    box.append(link);
} }
async function openTitleDetail(x, trigger, seasonal = false) { $('seasonDetailActions').hidden = !seasonal; $('seasonDetailStatus').textContent = ''; const run = ++titleDetailRun; titleDetailAbort?.abort(); const abort = new AbortController(); titleDetailAbort = abort; titleReturnFocus = trigger; renderTitleDetail(x, !demo && !!x.tmdb); if (!titleDialog.open)
    titleDialog.showModal(); $('titleDetailClose').focus(); if (demo || !x.tmdb)
    return; try {
    const r = await fetch('/api/tmdb-detail?' + new URLSearchParams({ type: x.type, id: String(x.tmdb) }), { signal: abort.signal });
    const d = await r.json();
    if (!r.ok)
        throw Error(d.error || 'Ficha no disponible.');
    if (run === titleDetailRun && titleDialog.open)
        renderTitleDetail({ ...x, ...d });
}
catch (e) {
    if (run === titleDetailRun && titleDialog.open && e.name !== 'AbortError') {
        renderTitleDetail(x);
        $('titleDetailBody').append(elem('p', 'small muted', 'No se pudo ampliar la ficha. Cerrá y reintentá.'));
    }
} }
$('titleDetailClose').onclick = () => titleDialog.close();
titleDialog.addEventListener('close', () => { titleDetailRun++; titleDetailAbort?.abort(); titleReturnFocus?.focus(); titleReturnFocus = null; });
titleDialog.addEventListener('click', e => { if (e.target === titleDialog) {
    const r = titleDialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
        titleDialog.close();
} });
function renderPassport(d) { const entries = Object.entries(d.countries || {}).filter(([code, n]) => /^[A-Z]{2}$/.test(code) && n > 0).sort((a, b) => b[1] - a[1]); $('passport').hidden = false; $('passportSummary').textContent = entries.length ? `${entries.length} países descubiertos · películas con país informado por Trakt` : 'Todavía no hay países informados en tu historial.'; const box = $('passportStamps'); box.replaceChildren(); for (const [code, n] of entries) {
    const b = elem('button', 'passport-stamp');
    b.type = 'button';
    const flag = RandomPresentation.flagIcon(code);
    b.append(flag, elem('strong', '', countryName(code)), elem('span', 'small muted', `${n} ${n === 1 ? 'película' : 'películas'}`));
    b.onclick = () => { goView('roulette'); $('nationalCountry').value = code; $('nationalCountry').dispatchEvent(new Event('change')); $('nationalCinema').scrollIntoView({ block: 'start' }); };
    box.append(b);
} }
// Screen navigation preserves the current draw and keeps the start page short.
$('mobileSource').onchange = () => chooseMode($('mobileSource').value);
let featuredArtRequested = false;
async function ensureExploreArt() { if (!tmdbConfigured || featuredArtRequested)
    return; featuredArtRequested = true; try {
    const d = await api('/api/featured-art');
    for (const entry of d.items || []) {
        const g = ShuffleGroups.find(x => x.id === entry.id);
        if (g && entry.image)
            g.image = entry.image;
        for (const card of document.querySelectorAll('.shelf-card')) {
            if (card.dataset.groupId !== entry.id || !entry.image)
                continue;
            const art = card.querySelector('.shelf-art');
            const img = elem('img', 'featured-art');
            img.alt = '';
            img.onload = () => art.replaceChildren(img);
            img.src = entry.image;
        }
    }
}
catch {
    featuredArtRequested = false;
} }
const viewIds = ['roulette', 'titleSearch', 'collections', 'mySpace', 'together', 'guide'];
function goView(view, { scroll = true, updateHash = true } = {}) { if (!viewIds.includes(view))
    view = 'roulette'; if(view !== 'roulette') MatineExperience.leave(); for (const e of document.querySelectorAll('[data-view]'))
    e.hidden = e.dataset.view !== view; for (const a of document.querySelectorAll('[data-view-link]')) {
    if (a.dataset.viewLink === view)
        a.setAttribute('aria-current', 'page');
    else
        a.removeAttribute('aria-current');
} if (updateHash && location.hash !== '#' + view)
    historyReplace(view); if (scroll)
    window.scrollTo({ top: 0, behavior: 'instant' }); if (view === 'collections')
    ensureExploreArt(); if(view==='mySpace') MatineVideoclub.refresh(); if (view === 'roulette')
    queueMicrotask(() => { if ($('nationalCinema').getBoundingClientRect().top < innerHeight + 150)
        loadNationalPreview(); }); }
function historyReplace(view) { try {
    window.history.pushState(null, '', '#' + view);
}
catch { } }
for (const a of document.querySelectorAll('[data-view-link]'))
    a.onclick = e => { e.preventDefault(); goView(a.dataset.viewLink); };
MatineExperience.mount();
MatineVideoclub.mount(()=>({connected,demo,account:prefKey,ready:listsReady,items:(sources.find(s=>s.kind==='watchlist'||s.id==='demo-w')?.items||[]),stats:nationalData,genres:genreNames,artAvailable:tmdbConfigured&&!demo}),openTitleDetail,goView,items=>api('/api/agenda-art',{method:'POST',body:JSON.stringify({items})}));
MatineGuide.mountGuide(goView);
MatineOnboarding.mount({connect:()=> $('connect').click(), account:()=>({connected,configured,demo}), setOnly:v=>{onlyPreferred=v&&subscriptionIds.size>0;savePrefs();render();}, getOnly:()=>onlyPreferred, goView});
window.addEventListener('hashchange', () => goView(location.hash.slice(1), { updateHash: false }));
goView(location.hash.slice(1), { scroll: false, updateHash: false });
const warningLabels = ['Muerte o daño a animales', 'Suicidio', 'Autolesiones', 'Violencia sexual', 'Violencia doméstica', 'Maltrato infantil', 'Muerte de un menor', 'Duelo o pérdida', 'Violencia gráfica o tortura', 'Trastornos de la conducta alimentaria', 'Consumo problemático de sustancias', 'Discriminación', 'Pérdida gestacional', 'Luces intermitentes'];
function setWarningPrefs(p) { avoidWarnings = new Set((Array.isArray(p.avoidWarnings) ? p.avoidWarnings : []).filter(x => warningLabels.includes(x))); avoidUnknown = !!p.avoidUnknown; $('warningUnknown').checked = avoidUnknown; for (const i of $('warningPreferences').querySelectorAll('input'))
    i.checked = avoidWarnings.has(i.value); }
for (const label of warningLabels) {
    const row = elem('label', 'compact-check'), i = elem('input');
    i.type = 'checkbox';
    i.value = label;
    i.onchange = () => { if (i.checked)
        avoidWarnings.add(label);
    else
        avoidWarnings.delete(label); savePrefs(); };
    row.append(i, document.createTextNode(label));
    $('warningPreferences').append(row);
}
$('warningUnknown').onchange = () => { avoidUnknown = $('warningUnknown').checked; savePrefs(); };
for (let y = new Date().getFullYear(); y >= 2000; y--)
    $('annualYear').append(new Option(String(y), String(y)));
let annualRun = 0, clubRun = 0, clubCurrent = null, clubBusy = false;
function clearNewAccount() { annualRun++; clubRun++; clubCurrent = null; clubBusy = false; for (const id of ['annualSummary', 'bingoGrid', 'clubGroups', 'clubDetail'])
    $(id).replaceChildren(); $('clubDetail').hidden = true; for (const id of ['annualStatus', 'clubStatus'])
    $(id).textContent = ''; }
function renderAnnual(d) { const box = $('annualSummary'); box.replaceChildren(); metric(box, 'Películas distintas', d.movies); metric(box, 'Reproducciones', d.plays); metric(box, 'Horas registradas (aprox.)', Math.round(d.minutes / 60)); const favorite = Object.entries(d.genres).sort((a, b) => b[1] - a[1])[0]; metric(box, 'Género más visto', favorite ? genreNames[favorite[0]] || favorite[0] : '—'); RandomPresentation.months(box, d.months); const bingo = $('bingoGrid'); bingo.replaceChildren(); for (const [name, done] of [['Cine argentino', !!d.countries.AR], ['Terror', !!d.genres.horror], ['Comedia', !!d.genres.comedy], ['Animación', !!d.genres.animation], ['5 décadas', Object.keys(d.decades).length >= 5], ['5 países', Object.keys(d.countries).length >= 5], ['10 películas', d.movies >= 10], ['30 películas', d.movies >= 30], ['12 meses', d.months.every(n => n > 0)]]) {
    const tile = elem('div', 'bingo-tile' + (done ? ' achieved' : ''));
    tile.append(elem('strong', '', done ? '✓' : '○'), elem('span', 'small', name));
    bingo.append(tile);
} }
$('loadAnnual').onclick = async () => { const run = ++annualRun, year = Number($('annualYear').value); $('loadAnnual').disabled = true; $('annualStatus').textContent = 'Consultando historial del año…'; try {
    const d = demo ? { year, movies: 24, plays: 27, minutes: 2700, knownRuntime: 24, genres: { comedy: 8, horror: 3 }, countries: { AR: 3, JP: 2 }, decades: { 1990: 2, 2000: 8, 2010: 14 }, months: Array(12).fill(2) } : await api('/api/annual?year=' + year);
    if (run !== annualRun)
        return;
    renderAnnual(d);
    $('annualStatus').textContent = demo ? 'Datos de ejemplo.' : 'Historial de películas del año seleccionado (UTC). Las horas solo incluyen duraciones informadas.';
}
catch (e) {
    if (run === annualRun)
        $('annualStatus').textContent = e.message;
}
finally {
    $('loadAnnual').disabled = false;
} };
async function clubRequest(action, extra = {}) { if (clubBusy)
    return; if (!connected || !cloudConfigured) {
    $('clubStatus').textContent = 'Conectá Trakt y configurá DATABASE_URL en Render para usar grupos permanentes.';
    return;
} clubBusy = true; const run = ++clubRun, key = prefKey; $('clubStatus').textContent = 'Consultando club…'; try {
    const d = await api('/api/club', { method: 'POST', body: JSON.stringify({ action, id: clubCurrent?.id, ...extra }) });
    if (run !== clubRun || key !== prefKey)
        return;
    $('clubStatus').textContent = d.code ? 'Código de invitación: ' + d.code : 'Listo.';
    if (d.groups) {
        const box = $('clubGroups');
        box.replaceChildren();
        for (const g of d.groups) {
            const b = elem('button', 'secondary', `${g.name} · ${g.memberCount} integrantes`);
            b.onclick = () => clubRequest('view', { id: g.id });
            box.append(b);
        }
        if (!d.groups.length)
            box.append(elem('p', 'small muted', 'Todavía no tenés grupos.'));
    }
    if (d.group)
        renderClub(d.group);
    if (d.ok) {
        clubCurrent = null;
        $('clubDetail').hidden = true;
        $('clubGroups').replaceChildren();
    }
    if (d.code) {
        const b = elem('button', 'secondary', 'Copiar invitación');
        b.onclick = () => navigator.clipboard.writeText(d.code).then(() => { $('clubStatus').textContent = 'Código copiado.'; }).catch(() => { });
        $('clubDetail').append(b);
    }
}
catch (e) {
    if (run === clubRun)
        $('clubStatus').textContent = e.message;
}
finally {
    if (run === clubRun)
        clubBusy = false;
} }
function renderClub(g) { clubCurrent = g; const box = $('clubDetail'); box.hidden = false; box.replaceChildren(); box.append(elem('h3', '', g.name), elem('p', 'small muted', `Semana del ${g.week} · ${g.members.join(', ')}`)); if (g.selected) {
    const winner = g.choices.find(c => c.id === g.selected);
    if (winner)
        box.append(elem('p', 'club-winner', 'Película de la semana: ' + winner.title));
}
else if (g.owner) {
    const choose = elem('button', 'primary', 'Elegir la película de la semana');
    choose.onclick = () => { if (confirm('¿Cerrar la votación y elegir entre los títulos con más votos?'))
        clubRequest('choose'); };
    choose.disabled = !g.choices.some(c => c.votes > 0);
    box.append(choose);
} if (g.archive?.some(w => w.selected)) {
    const d = elem('details', 'profile-section'), summary = elem('summary', '', 'Películas de semanas anteriores');
    d.append(summary);
    for (const w of g.archive.filter(w => w.selected).reverse())
        d.append(elem('p', 'small', w.week + ' · ' + w.selected.title));
    box.append(d);
} const row = elem('div', 'club-form'), q = elem('input'); q.placeholder = 'Buscar película para proponer'; q.setAttribute('aria-label', 'Buscar película para proponer'); const find = elem('button', 'secondary', 'Buscar'); const matches = elem('div', 'club-groups'); find.onclick = async () => { if (q.value.trim().length < 2)
    return; find.disabled = true; matches.textContent = 'Buscando…'; try {
    const d = await api('/api/title-search?type=movie&q=' + encodeURIComponent(q.value.trim()));
    if (clubCurrent?.id !== g.id || !matches.isConnected)
        return;
    matches.replaceChildren();
    for (const x of d.items.slice(0, 8)) {
        const b = elem('button', 'secondary', x.title + ' · ' + (x.year || ''));
        b.onclick = () => clubRequest('propose', { mediaId: Number(x.tmdb || x.id) });
        matches.append(b);
    }
}
catch (e) {
    matches.textContent = e.message;
}
finally {
    find.disabled = false;
} }; row.append(q, find); box.append(row, matches); for (const c of g.choices) {
    const card = elem('div', 'club-choice');
    card.append(elem('strong', '', c.title), elem('p', 'small muted', `${c.votes} votos · ${c.ratingCount ? c.average.toFixed(1) + '/10 (' + c.ratingCount + ' puntuaciones)' : 'Sin puntuaciones'}`));
    const vote = elem('button', 'secondary', g.myVote === c.id ? '✓ Mi voto' : 'Votar');
    vote.disabled = !!g.selected || g.myVote === c.id;
    vote.onclick = () => clubRequest('vote', { mediaId: c.id });
    const rate = elem('select');
    rate.setAttribute('aria-label', 'Puntuación para ' + c.title);
    rate.append(new Option('Puntuar', ''));
    for (let i = 1; i <= 10; i++)
        rate.append(new Option(i + '/10', i));
    rate.onchange = () => { if (rate.value)
        clubRequest('rate', { mediaId: c.id, rating: Number(rate.value) }); };
    card.append(vote, rate);
    box.append(card);
} const actions = elem('div', 'space-actions'); for (const [action, label] of [['view', 'Actualizar'], ...(g.owner ? [['invite', 'Nueva invitación'], ['delete', 'Eliminar club']] : [['leave', 'Salir del club']])]) {
    const b = elem('button', 'secondary', label);
    b.onclick = () => { if (['delete', 'leave', 'invite'].includes(action) && !confirm(label + ' ¿Continuar?'))
        return; clubRequest(action); };
    actions.append(b);
} box.append(actions); }
$('clubRefresh').onclick = () => clubRequest('list');
$('clubCreate').onclick = () => clubRequest('create', { name: $('clubName').value.trim() });
$('clubJoin').onclick = () => clubRequest('join', { code: $('clubCode').value.trim() });
// Editorial content is deliberately separate from live TMDB catalogue data.
const arEras = [
    ['1896–1929', 'Los primeros fotogramas', 'Las primeras proyecciones públicas y los registros de Eugenio Py abrieron el camino. Mario Gallo llevó episodios históricos al cine de ficción; el 23 de mayo recuerda ese período fundacional.', 'https://www.cultura.gob.ar/como-fue-la-primera-proyeccion-de-cine-en-nuestro-pais-9261/'],
    ['1930–1950', 'La época de los estudios', 'El sonido óptico cambió la industria en 1933: Argentina Sono Film y Lumiton impulsaron largometrajes con música, estrellas populares y relatos urbanos. El tango se convirtió en un lenguaje cinematográfico.', 'https://cultura.gob.ar/tango-la-primera-pelicula-sonora-de-la-argentina-a-85-anos-de-su-estreno_5721/'],
    ['1950–1970', 'Una nueva mirada', 'El cine de autor exploró conflictos familiares, desigualdad y búsquedas estéticas propias. Torre Nilsson y Leonardo Favio fueron figuras decisivas; Vlasta Lah abrió camino a las directoras del cine sonoro.', 'https://www.cultura.gob.ar/torre-nilsson-pionero-del-cine-argentino-de-autor-8264/'],
    ['1970–1989', 'Memoria y democracia', 'La historia política y social atravesó las películas. En los años de recuperación democrática, el cine volvió sobre la memoria colectiva y los conflictos de identidad. La historia oficial obtuvo el Oscar en 1986.', 'https://www.oscars.org/oscars/ceremonies/1986'],
    ['1990–2009', 'Nuevo cine argentino', 'Las películas de Rejtman, Caetano, Stagnaro, Trapero y Martel renovaron las formas de contar: espacios cotidianos, realismo, silencios y voces que antes tenían poca presencia.', 'https://www.argentina.gob.ar/noticias/javier-campo-nuestra-cinematografia-es-un-ejemplo-en-el-mundo'],
    ['2010 en adelante', 'Historias que cruzan fronteras', 'El secreto de sus ojos obtuvo el Oscar en 2010. El cine argentino continúa combinando propuestas de autor, documentales, géneros populares y coproducciones internacionales.', 'https://www.oscars.org/oscars/ceremonies/2010']
];
const arFilms = [['¡Tango!', 1933], ['Los tres berretines', 1933], ['La casa del ángel', 1957], ['Las furias', 1960], ['Crónica de un niño solo', 1965], ['Juan Moreira', 1973], ['La Patagonia rebelde', 1974], ['Camila', 1984], ['La historia oficial', 1985], ['Pizza, birra, faso', 1998], ['Mundo grúa', 1999], ['Nueve reinas', 2000], ['La ciénaga', 2001], ['El secreto de sus ojos', 2009], ['Relatos salvajes', 2014], ['Zama', 2017], ['Argentina, 1985', 2022]];
const arDirectors = [
    ['Leopoldo Torre Nilsson', 'Cine de autor, literatura y tensiones familiares.', 'La casa del ángel · La mano en la trampa', 'https://www.cultura.gob.ar/torre-nilsson-pionero-del-cine-argentino-de-autor-8264/'],
    ['Vlasta Lah', 'Pionera de la dirección de largometrajes de ficción sonoros en Argentina.', 'Las furias · Las modelos', 'https://www.argentina.gob.ar/noticias/vlasta-lah-la-primera-directora-del-cine-sonoro-argentino'],
    ['Leonardo Favio', 'Una mirada poética y popular sobre personajes marginales y figuras de la cultura argentina.', 'Crónica de un niño solo · Juan Moreira', 'https://www.argentina.gob.ar/node/331172'],
    ['María Luisa Bemberg', 'Historias que cuestionan los roles de género y las estructuras de poder.', 'Camila · Yo, la peor de todas', 'https://www.argentina.gob.ar/node/464142'],
    ['Luis Puenzo', 'Memoria histórica e identidad en el cine argentino.', 'La historia oficial', 'https://www.oscars.org/oscars/ceremonies/1986'],
    ['Adrián Caetano', 'Realismo urbano y protagonistas en los márgenes de la sociedad.', 'Pizza, birra, faso', 'https://www.argentina.gob.ar/noticias/javier-campo-nuestra-cinematografia-es-un-ejemplo-en-el-mundo'],
    ['Martín Rejtman', 'Observación de lo cotidiano y renovación del lenguaje cinematográfico.', 'Rapado', 'https://www.argentina.gob.ar/noticias/javier-campo-nuestra-cinematografia-es-un-ejemplo-en-el-mundo'],
    ['Pablo Trapero', 'Relatos sociales y tensiones de la vida cotidiana.', 'Mundo grúa · La quietud', 'https://www.argentina.gob.ar/noticias/javier-campo-nuestra-cinematografia-es-un-ejemplo-en-el-mundo'],
    ['Lucrecia Martel', 'Paisajes, sonido y relaciones sociales desde una mirada singular.', 'La ciénaga · La niña santa · Zama', 'https://www.argentina.gob.ar/node/276329'],
    ['Juan José Campanella', 'Narraciones de memoria, afectos y suspenso.', 'El secreto de sus ojos', 'https://www.oscars.org/oscars/ceremonies/2010']
];
let natPreviewRun = 0, natPreviewCountry = "", natLibraryRun = 0, natLibraryPage = 0, natLibraryBusy = false, natLibraryRows = [], natEditorialLoaded = false, natDirectorRun = 0, natDirectorsLoaded = false;
const natPersons = new Map();
function renderNationalWatched() {
    const box = $('nationalWatched'), row = $('nationalWatchedRow');
    if (!box || !connected || !nationalData?.countryFilms) { if(box) {box.hidden=true; row.replaceChildren(); delete row.dataset.key;} return; }
    const films = nationalData.countryFilms[nationalCountry] || [];
    const key = nationalCountry + ':' + JSON.stringify(films.map(x => x.id));
    box.hidden = false;
    if (row.dataset.key === key) return;
    row.dataset.key = key; row.replaceChildren();
    $('nationalWatchedCount').textContent = `${films.length} vistas · país registrado en Trakt`;
    let limit = 12;
    const paint = () => { row.replaceChildren(...films.slice(0,limit).map(x => {
        const card = nationalCard(x); card.classList.add('is-seen');
        if (x.tmdb && tmdbConfigured) api('/api/tmdb-detail?type=movie&id='+x.tmdb).then(d => { if(card.isConnected) { const enriched=nationalCard({...x,...d,id:x.id}); enriched.classList.add('is-seen'); card.replaceWith(enriched); } }).catch(()=>{});
        return card;
    })); $('nationalWatchedMore').hidden = limit >= films.length; };
    $('nationalWatchedMore').onclick = () => { limit += 12; paint(); }; paint();
}
function nationalCard(x) { const verified = connected && historyReady || demo; return MatineUI.mediaCard(x,{state:verified?(L.hasSeen(x,watched)?(x.type==='show'?'✓ Empezada / vista':'✓ Vista'):'Pendiente'):'',open:openTitleDetail}); }
async function loadNationalPreview(force = false) { if (!tmdbConfigured || demo || (!force && $('nationalCinema').hidden) || natPreviewCountry === nationalCountry)
    return; const country = nationalCountry, run = ++natPreviewRun; natPreviewCountry = country; try {
    const d = await api('/api/national?' + new URLSearchParams({ country, mode:$('nationalMode').value, page: '1' }));
    if (run !== natPreviewRun || country !== nationalCountry)
        return;
    if (Number.isSafeInteger(d.total) && d.total >= 0) nationalTotals.set(country, d.total);
    nationalCatalogueErrors.delete(country);
    renderNational();
    const rows = d.items.filter(x => x.poster).slice(0, 6);
    const artwork = rows.find(x => /^https:\/\/image\.tmdb\.org\//.test(x.fanart || ''))?.fanart;
    $('nationalCinema').style.setProperty('--national-art', artwork ? `url("${artwork}")` : 'none');
    $('nationalPreviewRow').replaceChildren(...rows.map(nationalCard));
    $('nationalPreview').hidden = !rows.length;
    if (d.partial && !nationalBusy) $('nationalStatus').textContent = 'Algunas producciones no pudieron verificarse. Solo mostramos las confirmadas.';
}
catch {
    if (run === natPreviewRun) {
        natPreviewCountry = '';
        nationalCatalogueErrors.add(country);
        renderNational();
    }
} }
function resetNationalLibrary() { $("nationalCinema").style.removeProperty("--national-art"); natPreviewRun++; natPreviewCountry = ""; $("nationalPreview").hidden = true; $("nationalPreviewRow").replaceChildren(); natLibraryRun++; natDirectorRun++; natLibraryPage = 0; natLibraryRows = []; natLibraryBusy = false; $('nationalPosters').replaceChildren(); $('nationalBrowseStatus').textContent = ''; $('nationalMore').hidden = true; $('nationalDirectorDetail').hidden = true; for (const [tab, body] of [['nationalBrowseTab', 'nationalBrowseBody'], ['nationalHistoryTab', 'nationalHistoryBody'], ['nationalDirectorsTab', 'nationalDirectorsBody']]) {
    $(tab).setAttribute('aria-expanded', 'false');
    $(body).hidden = true;
} }
async function loadNationalLibrary(more = false) { if (natLibraryBusy && more)
    return; const run = ++natLibraryRun, country = nationalCountry, decade = $('nationalDecade').value; natLibraryBusy = true; if (!more) {
    natLibraryRows = [];
    natLibraryPage = 0;
    $('nationalPosters').replaceChildren();
} $('nationalMore').disabled = true; $('nationalBrowseStatus').textContent = 'Buscando películas…'; try {
    const d = demo && !tmdbConfigured ? { items: country === 'AR' && $('nationalMode').value === 'national' ? arFilms.filter(x => !decade || decade === 'early' && x[1] < 1930 || Number(decade) <= x[1] && x[1] < Number(decade) + 10).map(([title, year]) => ({ id: 'demo-national-' + year + title, type: 'movie', title, year })) : [], page: 1, more: false, total: 0 } : await api('/api/national?' + new URLSearchParams({ country, mode:$('nationalMode').value, decade, page: String(natLibraryPage + 1) }));
    if (run !== natLibraryRun)
        return;
    natLibraryPage = d.page;
    if (!decade && !demo && Number.isSafeInteger(d.total) && d.total >= 0) {
        nationalTotals.set(country, d.total);
        renderNational();
    }
    natLibraryRows = [...new Map([...natLibraryRows, ...d.items].map(x => [L.identity(x), x])).values()];
    const grid = $('nationalPosters');
    grid.replaceChildren(...natLibraryRows.map(nationalCard));
    $('nationalBrowseStatus').textContent = natLibraryRows.length ? `${natLibraryRows.length} películas cargadas${demo && !tmdbConfigured ? ' · selección de ejemplo' : d.total ? ' · ' + d.total.toLocaleString('es-AR') + ' resultados registrados en TMDB' : ''}${d.pageLimit ? ' · elegí una década para ampliar la búsqueda' : ''}` : 'No encontramos películas en esta época.';
    $('nationalMore').hidden = !d.more;
}
catch (e) {
    if (run === natLibraryRun) {
        $('nationalBrowseStatus').textContent = 'No se pudo cargar: ' + e.message;
        $('nationalMore').hidden = false;
    }
}
finally {
    if (run === natLibraryRun) {
        natLibraryBusy = false;
        $('nationalMore').disabled = false;
    }
} }
function nationalSource(url) { const a = elem('a', 'small national-source', 'Leer más ↗'); a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer'; return a; }
function normNational(s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, ''); }
async function loadNationalHistory() { if (natEditorialLoaded)
    return; natEditorialLoaded = true; const t = $('nationalTimeline'); for (const [years, title, desc, url] of arEras) {
    const a = elem('article', 'national-era');
    a.append(elem('span', 'national-era-year', years), elem('h4', '', title), elem('p', 'small', desc), nationalSource(url));
    t.append(a);
} const grid = $('nationalEssentials'); for (const [title, year] of arFilms) {
    const item = { type: 'movie', id: 'editorial-' + title, title, year };
    const card = nationalCard(item);
    grid.append(card);
    if (!demo && tmdbConfigured) {
        api('/api/title-search?' + new URLSearchParams({ q: title, type: 'movie', page: '1' })).then(d => { const hit = d.items.find(x => x.year === year && normNational(x.title) === normNational(title)); if (hit)
            card.replaceWith(nationalCard(hit));
        else
            card.onclick = () => { goView('titleSearch'); $('titleQuery').value = title; $('titleType').value = 'movie'; titleSearch(); }; }).catch(() => { card.onclick = () => { goView('titleSearch'); $('titleQuery').value = title; $('titleType').value = 'movie'; titleSearch(); }; });
    }
} }
async function openNationalDirector(row, trigger) { const [name, desc, films, url] = row, run = ++natDirectorRun; const box = $('nationalDirectorDetail'); box.hidden = false; box.replaceChildren(elem('h3', '', name), elem('p', '', desc), elem('p', 'small muted', 'Para empezar: ' + films), nationalSource(url)); const status = elem('p', 'small muted', 'Cargando filmografía…'); box.append(status); if (demo || !tmdbConfigured) {
    status.textContent = 'Filmografía dinámica disponible al configurar TMDB.';
    return;
} try {
    let hit = natPersons.get(name);
    if (!hit) {
        const d = await api('/api/group-search?' + new URLSearchParams({ kind: 'director', q: name }));
        hit = d.items.find(x => normNational(x.name) === normNational(name));
        if (hit)
            natPersons.set(name, hit);
    }
    if (run !== natDirectorRun)
        return;
    if (!hit)
        throw Error('No encontramos una coincidencia exacta.');
    const d = await api('/api/group?' + new URLSearchParams({ kind: 'director', id: String(hit.id) }));
    if (run !== natDirectorRun)
        return;
    status.textContent = `${d.items.length} películas con crédito de dirección en TMDB · puede incluir producciones de otros países.`;
    const grid = elem('div', 'national-poster-grid');
    grid.append(...d.items.map(nationalCard));
    box.append(grid);
    box.scrollIntoView({ block: 'nearest' });
}
catch (e) {
    if (run === natDirectorRun)
        status.textContent = 'Filmografía no disponible: ' + e.message;
} }
function loadNationalDirectors() { if (natDirectorsLoaded)
    return; natDirectorsLoaded = true; for (const row of arDirectors) {
    const [name, desc] = row, b = elem('button', 'national-director');
    b.type = 'button';
    const art = elem('div', 'national-director-art', '');
    const copy = elem('div', '');
    copy.append(elem('strong', '', name), elem('p', 'small muted', desc));
    b.append(art, copy);
    b.onclick = () => openNationalDirector(row, b);
    $('nationalDirectors').append(b);
    if (!demo && tmdbConfigured)
        api('/api/group-search?' + new URLSearchParams({ kind: 'director', q: name })).then(d => { const hit = d.items.find(x => normNational(x.name) === normNational(name)); if (hit) {
            natPersons.set(name, hit);
            if (hit.image) {
                const img = elem('img');
                img.src = hit.image;
                img.loading = 'lazy';
                img.alt = '';
                img.onerror = () => img.remove();
                art.append(img);
            }
        } }).catch(() => { });
} }
for (let y = Math.floor(new Date().getFullYear() / 10) * 10; y >= 1930; y -= 10)
    $('nationalDecade').append(new Option('Década de ' + y, String(y)));
for (const [tab, body, load] of [['nationalBrowseTab', 'nationalBrowseBody', () => loadNationalLibrary()], ['nationalHistoryTab', 'nationalHistoryBody', loadNationalHistory], ['nationalDirectorsTab', 'nationalDirectorsBody', loadNationalDirectors]]) {
    $(tab).onclick = () => { const open = $(body).hidden; for (const [t, b] of [['nationalBrowseTab', 'nationalBrowseBody'], ['nationalHistoryTab', 'nationalHistoryBody'], ['nationalDirectorsTab', 'nationalDirectorsBody']]) {
        $(b).hidden = true;
        $(t).setAttribute('aria-expanded', 'false');
    } if (open) {
        $(body).hidden = false;
        $(tab).setAttribute('aria-expanded', 'true');
        if (tab !== 'nationalBrowseTab' || !natLibraryPage)
            load();
    } };
}
$('nationalDecade').onchange = () => loadNationalLibrary();
$('nationalMore').onclick = () => loadNationalLibrary(true);
if ('IntersectionObserver' in window)
    new IntersectionObserver(entries => { if (entries.some(e => e.isIntersecting))
        loadNationalPreview(); }, { rootMargin: '150px' }).observe($('nationalCinema'));
$('nationalCountry').addEventListener('change', () => loadNationalPreview());
// Home dashboard: open on demand, without querying private data on every visit.
for (const id of ['loadInsights', 'loadAgenda', 'loadAnnual']) {
    const panel = $('dashboard-' + id);
    panel.addEventListener('toggle', () => { if (panel.open && connected) {
        const target = { loadInsights: 'insights', loadAgenda: 'agendaList', loadAnnual: 'annualSummary' }[id];
        if (!$(target).children.length && !$(id).disabled)
            $(id).click();
    } });
}
for (const button of document.querySelectorAll('[data-dashboard]'))
    button.addEventListener('click', () => { goView('mySpace'); MatineGuide.selectProfile('activity'); const panel = $('dashboard-' + button.dataset.dashboard); panel.open = true; panel.scrollIntoView({ block: 'start' }); });
RandomSeasonal.init({ api, card: nationalCard, open: openTitleDetail, detailOpen: () => titleDialog.open, isDemo: () => demo, configured: () => tmdbConfigured, account: () => ({ connected, historyReady, watched, epoch: syncGeneration }), seen: L.hasSeen, blocked: isBlocked, identity: L.identity, onDraw: x=>MatineVideoclub.record(x,'Temporadas') });
ShuffleCinema.init({ api, card: nationalCard, configured: () => tmdbConfigured, isDemo: () => demo, identity: L.identity });
(async () => { applyTheme(readStore('random-media-guest-theme', 'tinto')); initDemo(); renderBlocked(); sourceRender(); resultRender(); render(); if (location.protocol === 'file:' || document.documentElement.dataset.standalone === 'true') {
    await chooseMode('popular');
    $('browseStatus').textContent = 'Modo demo · selecciones de ejemplo de Matiné, no recomendaciones en vivo.'; setBrowseActions();
    MatineOnboarding.ready();
    return;
} try {
    const s = await api('/api/status');
    configured = s.configured;
    tmdbConfigured = s.tmdbConfigured;
    cloudConfigured = !!s.databaseConfigured;
    RandomSeasonal.refresh();
    ShuffleCinema.refresh();
    const q = new URLSearchParams(location.search), authError = q.get('authError');
    if (q.size)
        window.history.replaceState({}, '', location.pathname);
    if (configured || tmdbConfigured) {
        closeGroup();
        demo = false;
        connected = !!s.connected;
        historyReady = false;
        sources = [];
        watched.clear();
        resumeItems = [];
        collections = {};
        history = [];
        if (!connected) restoreGuestPrefs();
        current = null;
        $('unseen').checked = connected;
        sourceRender();
        resultRender();
        render();
        if (connected) {
            $('generalPlatform').checked = false;
            if (q.has('connected'))
                try {
                    localStorage.setItem('shuffle-session-change', String(Date.now()));
                }
                catch { }
            loadCatalog();
        }
        if (tmdbConfigured) {
            await chooseMode('popular');
            loadFeatured();
            if (!$('nationalCinema').hidden && $('nationalCinema').getBoundingClientRect().top < innerHeight + 150)
                loadNationalPreview();
            if (location.hash === '#collections')
                ensureExploreArt();
        }
        else if (!connected)
            notice('Conectá Trakt para usar tus listas.');
    }
    else {
        await chooseMode('popular');
        notice('Modo demo: configurá las APIs para usar datos reales.');
    }
    if (authError)
        notice(authError);
    MatineOnboarding.ready();
}
catch (e) {
    notice('No se pudo consultar el servidor: ' + e.message + ' · Los datos de ejemplo no son tu cuenta.');
} })();

function restoreGuestPrefs(){history=readStore('matine:guest-history',[]);if(!Array.isArray(history))history=[];const p=readStore('matine:guest-prefs',{}); setMusicService(p.musicService); subscriptionIds=new Set((Array.isArray(p.subs)?p.subs:[]).filter(x=>/^\d+$/.test(String(x))).map(String).slice(0,20)); onlyPreferred=!!p.only&&subscriptionIds.size>0; excludedCountries=new Set((Array.isArray(p.countries)?p.countries:[]).filter(c=>countryCodes.includes(c))); setWarningPrefs(p); blockedMedia=validBlocked(p.blocked); $('completeOnly').checked=!!p.complete; applyTheme(p.theme||readStore('random-media-guest-theme','tinto')); renderCountries();renderBlocked();renderSubscriptions();}
function applyGuestUI(){const guest=!connected&&!demo; document.documentElement.classList.toggle('guest-mode',guest);for(const e of document.querySelectorAll('[data-trakt-only]'))e.hidden=guest;for(const id of ['guestActivity','guestClub','guestLibrary'])$(id).hidden=!guest;for(const e of document.querySelectorAll('[data-guest-connect]')){e.disabled=!configured||$('connect').disabled;e.title=!configured?'Conexión con Trakt no disponible':'';e.onclick=()=>$('connect').click();}for(const mode of ['lists','resume']){const b=document.querySelector('[data-mode="'+mode+'"]');if(b){b.disabled=guest||busy||loadCount>0;b.title=guest?'Conectá Trakt para usar esta opción':'';}const o=[...$('mobileSource').options].find(x=>x.value===mode);if(o)o.disabled=guest;}for(const v of ['forgotten','recommended']){const o=[...$('quickPreset').options].find(x=>x.value===v);if(o)o.disabled=guest;}for(const id of ['unseen','nationalUnseen','seasonUnseen','groupUnseen']){const e=$(id);if(guest){e.checked=false;e.disabled=true;}const label=e.closest('label');if(label){label.classList.toggle('requires-trakt',guest);label.title=guest?'Conectá Trakt para excluir títulos vistos':'';}}if(guest){$('nextGroup').hidden=true;$('historyStatus').textContent='';}if(typeof MatineOnboarding!=='undefined')MatineOnboarding.updateAccount();}
