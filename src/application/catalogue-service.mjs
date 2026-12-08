import { fail } from '../shared/errors.mjs';

// The HTTP adapter supplies request decoding; the TMDB adapter supplies data and mapping.
export function createCatalogueService({ tmdb, body, tmdbImage, dateOf, released, tmdbRow, orderedMovies }) {
const catalogueKinds = new Set(['popular', 'trending', 'top']);
async function discoverCatalogue(kind, year) { if (!catalogueKinds.has(kind))
    throw fail('Catálogo inválido.'); if (year && !/^\d{4}$/.test(year))
    throw fail('Año inválido.'); const jobs = ['movie', 'tv'].map(async (type) => { const params = { language: 'es-AR', include_adult: 'false' }; let path; if (kind === 'trending')
    path = '/trending/' + type + '/week';
else {
    path = '/discover/' + type;
    params.sort_by = kind === 'top' ? 'vote_average.desc' : 'popularity.desc';
    if (kind === 'top')
        params['vote_count.gte'] = '300';
    params[type === 'movie' ? 'primary_release_date.lte' : 'first_air_date.lte'] = new Date().toISOString().slice(0, 10);
    if (year)
        params[type === 'movie' ? 'primary_release_year' : 'first_air_date_year'] = year;
} const first = await tmdb(path, { ...params, page: '1' }); const pages = await Promise.allSettled(Array.from({ length: Math.min(4, Math.max(0, Number(first.total_pages || 1) - 1)) }, (_, i) => tmdb(path, { ...params, page: String(i + 2) }))); return { items: [first, ...pages.filter(x => x.status === 'fulfilled').map(x => x.value)].flatMap(d => (d.results || []).filter(x => released(x) && (!year || dateOf(x).startsWith(year + '-'))).map(x => tmdbRow(x, type === 'movie' ? 'movie' : 'show'))), partial: pages.some(x => x.status === 'rejected') }; }); const r = await Promise.allSettled(jobs); if (r.every(x => x.status === 'rejected'))
    throw r[0].reason; return { items: [...new Map(r.flatMap(x => x.status === 'fulfilled' ? x.value.items : []).map(x => [x.type + ':' + x.id, x])).values()], warning: (r.some(x => x.status === 'rejected' || x.value?.partial) ? 'Catálogo parcial por error de API. ' : '') + 'Hasta 100 películas y 100 series según TMDB.' }; }
// General discovery: bounded requests per draw, not a fixed popular shortlist.
const genreIds = { action: [28, 10759], adventure: [12, 10759], animation: [16, 16], comedy: [35, 35], crime: [80, 80], documentary: [99, 99], drama: [18, 18], family: [10751, 10751], fantasy: [14, 10765], history: [36, null], horror: [27, null], music: [10402, null], mystery: [9648, 9648], romance: [10749, null], 'science-fiction': [878, 10765], thriller: [53, null], war: [10752, 10768], western: [37, 37] };
async function sampleCatalogue(u, rand = Math.random) {
    const q = u.searchParams, year = q.get('year') || '', kind = q.get('type') || 'all', genre = q.get('genre') || '', rating = Number(q.get('rating') || 0), provider = q.get('provider') || '', preset = q.get('preset') || '', runtime = Number(q.get('runtime') || 0);
    const now = new Date(), maxYear = now.getFullYear(), today = now.toISOString().slice(0, 10);
    if (!['all', 'movie', 'show'].includes(kind) || year && (!/^\d{4}$/.test(year) || Number(year) < 1870 || Number(year) > maxYear) || genre && !Object.hasOwn(genreIds, genre) || !Number.isFinite(rating) || rating < 0 || rating > 10 || provider && !/^\d{1,10}(?:\|\d{1,10}){0,19}$/.test(provider) || !['', 'gems', 'classics', 'nostalgia'].includes(preset) || !Number.isInteger(runtime) || runtime < 0 || runtime > 600)
        throw fail('Filtros de catálogo inválidos.');
    const types = (kind === 'all' ? ['movie', 'tv'] : [kind === 'movie' ? 'movie' : 'tv']).filter(t => !genre || genreIds[genre][t === 'movie' ? 0 : 1]);
    if (!types.length)
        return { items: [], warning: 'Este género no está disponible para el tipo elegido en TMDB.' };
    const jobs = types.map(async (t) => {
        const movie = t === 'movie', date = movie ? 'primary_release_date' : 'first_air_date';
        const params = { language: 'es-AR', include_adult: 'false', sort_by: rand() < .5 ? 'popularity.desc' : (movie ? 'primary_release_date.asc' : 'first_air_date.asc'), [date + '.lte']: today, ...(genre ? { with_genres: String(genreIds[genre][movie ? 0 : 1]) } : {}), ...(rating ? { 'vote_average.gte': String(rating), 'vote_count.gte': '1' } : {}), ...(runtime ? { 'with_runtime.lte': String(runtime) } : {}), ...(preset === 'gems' ? { 'vote_average.gte': String(Math.max(rating, 7)), 'vote_count.gte': '100', sort_by: 'popularity.asc' } : {}), ...(preset === 'classics' ? { 'vote_average.gte': String(Math.max(rating, 7.5)), 'vote_count.gte': '500' } : {}), ...(provider ? { watch_region: 'AR', with_watch_providers: provider, with_watch_monetization_types: 'flatrate|free|ads' } : {}) };
        // Three distinct page samples per type; bounded requests, not an exhaustive catalogue.
        const partitions = !year && preset === 'nostalgia' ? [{ [date + '.gte']: '1990-01-01', [date + '.lte']: '2009-12-31' }] : !year && preset === 'classics' ? [{ [date + '.lte']: '1999-12-31' }] : year ? [{ [movie ? 'primary_release_year' : 'first_air_date_year']: year }] : [{}, ...Array.from({ length: 2 }, () => { const decade = 1900 + 10 * Math.floor(rand() * (Math.floor((maxYear - 1900) / 10) + 1)); return { [date + '.gte']: decade + '-01-01', [date + '.lte']: decade + 9 >= maxYear ? today : (decade + 9) + '-12-31' }; })];
        const found = new Map();
        let partial = false;
        for (const partition of partitions) {
            try {
                const search = { ...params, ...partition };
                const first = await tmdb('/discover/' + t, { ...search, page: '1' });
                if (!first.results?.length)
                    continue;
                const pages = Math.min(500, Math.max(1, Number(first.total_pages) || 1));
                const count = year || preset === 'nostalgia' || preset === 'classics' ? 3 : 1;
                const picks = new Set();
                while (picks.size < Math.min(count, pages)) {
                    const choice = 1 + Math.floor(rand() * pages);
                    if (picks.has(choice)) {
                        for (let i = 1; i <= pages; i++)
                            if (!picks.has(i)) {
                                picks.add(i);
                                break;
                            }
                    }
                    else
                        picks.add(choice);
                }
                const rows = await Promise.allSettled([...picks].map(page => page === 1 ? first : tmdb('/discover/' + t, { ...search, page: String(page) })));
                for (const row of rows) {
                    if (row.status === 'rejected') {
                        partial = true;
                        continue;
                    }
                    for (const x of row.value.results || [])
                        if (released(x) && (!year || dateOf(x).startsWith(year + '-')))
                            found.set(x.id, { ...tmdbRow(x, movie ? 'movie' : 'show'), ...(runtime ? { runtimeCap: runtime } : {}), ...(provider ? { providerFilter: provider } : {}) });
                }
            }
            catch {
                partial = true;
            }
        }
        if (partial && !found.size)
            throw fail('No se pudo consultar esta parte del catálogo.', 502);
        return { items: [...found.values()], partial };
    });
    const results = await Promise.allSettled(jobs);
    if (results.every(x => x.status === 'rejected'))
        throw results[0].reason;
    return { items: results.flatMap(x => x.status === 'fulfilled' ? x.value.items : []), warning: results.some(x => x.status === 'rejected' || x.value?.partial) ? 'Muestra parcial: una consulta falló.' : '' };
}
// Explore collections through watched movie seeds and a varied public movie sample.
// Seasonal catalogue: resolve keyword IDs, then use TMDB's cached discovery endpoint.
// Load artwork in small batches; never fetch full metadata for an entire calendar.
async function agendaArt(req) {
    const data = await body(req), items = data.items;
    if (!Array.isArray(items) || items.length > 8 || items.some(x => !x || !['movie', 'show'].includes(x.type) || !/^\d{1,10}$/.test(String(x.id))))
        throw fail('Títulos inválidos.');
    const unique = [...new Map(items.map(x => [x.type + ':' + x.id, x])).values()];
    const results = await Promise.allSettled(unique.map(async (x) => { const d = await tmdb('/' + (x.type === 'movie' ? 'movie' : 'tv') + '/' + x.id, { language: 'es-AR' }); return { key: x.type + ':' + x.id, poster: tmdbImage(d.poster_path, 'w185') }; }));
    return { items: results.filter(x => x.status === 'fulfilled').map(x => x.value) };
}
async function cinemaCatalogue(u) {
    const mode = u.searchParams.get('mode') || 'now';
    const raw = u.searchParams.get('page') || '1';
    if (!['now', 'upcoming'].includes(mode) || !/^\d+$/.test(raw) || Number(raw) < 1 || Number(raw) > 500)
        throw fail('Selección de cartelera inválida.', 400);
    const page = Number(raw);
    const path = mode === 'now' ? '/movie/now_playing' : '/movie/upcoming';
    const data = await tmdb(path, { region: 'AR', language: 'es-AR', page: String(page) });
    if (!Array.isArray(data.results)) throw fail('No se pudo leer la cartelera.', 502);
    // Regional listings can include premieres with a primary release date in another country.
    // Do not remove them by comparing the global release date with today's date.
    const items = data.results.filter(x => !x.adult && Number.isSafeInteger(x.id) && x.id > 0 && (x.title || x.original_title)).map(x => tmdbRow({ ...x, title: x.title || x.original_title }, 'movie'));
    return { items, page, more: page < Math.min(500, Number(data.total_pages) || 1), region: 'AR', mode };
}
async function seasonalCatalogue(u, rand = Math.random) {
    const season = u.searchParams.get('season') || 'christmas', raw = u.searchParams.get('page') || '1';
    const keywords = { christmas: ['christmas', 'christmas eve'], halloween: ['halloween'], romance: ["valentine's day"], summer: ['summer vacation', 'summer holiday'], autumn: ['autumn', 'fall season'], winter: ['winter', 'snow'], spring: ['spring'] };
    if (!Object.hasOwn(keywords, season) || !/^\d+$/.test(raw) || Number(raw) < 1 || Number(raw) > 500)
        throw fail('Temporada o página inválida.');
    const results = await Promise.all(keywords[season].map(query => tmdb('/search/keyword', { query, page: '1' })));
    const names = new Set(keywords[season]);
    const ids = [...new Set(results.flatMap(d => (d.results || []).filter(x => names.has(String(x.name).toLowerCase()) && Number.isInteger(x.id) && x.id > 0).map(x => x.id)))];
    if (!ids.length)
        throw fail('No se encontraron etiquetas para esta temporada.', 502);
    const params = { language: 'es-AR', include_adult: 'false', with_keywords: ids.join('|'), sort_by: 'popularity.desc', 'primary_release_date.lte': new Date().toISOString().slice(0, 10) };
    let page = Number(raw), d = await tmdb('/discover/movie', { ...params, page: raw });
    const totalPages = Math.min(500, Number(d.total_pages) || 0);
    if (u.searchParams.get('random') === '1' && totalPages > 1) {
        page = 1 + Math.floor(rand() * totalPages);
        if (page !== Number(raw)) d = await tmdb('/discover/movie', { ...params, page: String(page) });
    }
    return { items: (d.results || []).filter(released).map(x => tmdbRow(x, 'movie')), page, totalPages, more: page < totalPages };
}
async function nationalCatalogue(u, rand = Math.random) {
    const country = u.searchParams.get('country') || 'AR', decade = u.searchParams.get('decade') || '', rawPage = u.searchParams.get('page');
    if (!/^[A-Z]{2}$/.test(country))
        throw fail('País inválido.');
    const mode = u.searchParams.get('mode') || 'national';
    if (!['national','coproduction'].includes(mode)) throw fail('Tipo de producción inválido.');
    const today = new Date().toISOString().slice(0, 10), params = { language: 'es-AR', include_adult: 'false', with_origin_country: country, sort_by: 'popularity.desc', 'primary_release_date.lte': today };
    if (decade === 'early')
        params['primary_release_date.lte'] = '1929-12-31';
    else if (decade) {
        const y = Number(decade);
        if (!/^\d{4}$/.test(decade) || y < 1930 || y > Math.floor(new Date().getFullYear() / 10) * 10 || y % 10 !== 0)
            throw fail('Época inválida.');
        params['primary_release_date.gte'] = `${y}-01-01`;
        params['primary_release_date.lte'] = [`${y + 9}-12-31`, today].sort()[0];
    }
    if (rawPage !== null && (!/^\d+$/.test(rawPage) || Number(rawPage) < 1 || Number(rawPage) > 500))
        throw fail('Página inválida.');
    let page = rawPage === null ? 1 : Number(rawPage), d = await tmdb('/discover/movie', { ...params, page: String(page) });
    if (rawPage === null) {
        const max = Math.min(500, Math.max(1, Number(d.total_pages) || 1));
        page = 1 + Math.floor(Math.pow(rand(), 2) * max);
        if (page !== 1)
            d = await tmdb('/discover/movie', { ...params, page: String(page) });
    }
    const totalPages = Math.max(0, Number(d.total_pages) || 0);
    const raw = (d.results || []).filter(released);
    const verified = await Promise.allSettled(raw.map(async x => {
        const detail = await tmdb('/movie/' + x.id, { language: 'es-AR' });
        const countries = (detail.production_countries || []).map(c => c.iso_3166_1);
        if (!countries.includes(country) || (mode === 'national' ? countries.length !== 1 : countries.length < 2)) return null;
        return tmdbRow({ ...x, ...detail }, 'movie');
    }));
    return { items: verified.flatMap(r => r.status === 'fulfilled' && r.value ? [r.value] : []), partial: verified.some(r => r.status === 'rejected'), mode, page, more: page < Math.min(500, totalPages), total: Number.isSafeInteger(d.total_results) && d.total_results >= 0 ? d.total_results : null, pageLimit: totalPages > 500 };
}
async function discoverSagas(req) {
    const b = await body(req), mode = b.mode || 'any', ids = b.seeds || [];
    if (!['any', 'new', 'continue'].includes(mode) || !Array.isArray(ids) || ids.length > 16 || ids.some(x => !/^\d{1,10}$/.test(String(x))))
        throw fail('Selección de sagas inválida.');
    const sample = (a, n) => { const copy = [...new Set(a)]; for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    } return copy.slice(0, n); };
    let seeds = mode === 'new' ? [] : ids.map(String), partial = false;
    if (mode !== 'continue') {
        const pages = [1 + Math.floor(Math.random() * 20), 1 + Math.floor(Math.random() * 50)];
        const results = await Promise.allSettled(pages.map(page => tmdb('/discover/movie', { language: 'es-AR', include_adult: 'false', sort_by: 'popularity.desc', page: String(page) })));
        for (const result of results) {
            if (result.status === 'fulfilled')
                seeds.push(...sample((result.value.results || []).filter(released).map(x => String(x.id)), 10));
            else
                partial = true;
        }
        if (!seeds.length && results.every(x => x.status === 'rejected'))
            throw results[0].reason;
    }
    seeds = [...new Set(seeds)];
    const collections = new Map();
    let errors = 0, ok = 0;
    for (let i = 0; i < seeds.length; i += 6) {
        const batch = await Promise.allSettled(seeds.slice(i, i + 6).map(id => tmdb('/movie/' + id, { language: 'es-AR' })));
        for (const x of batch) {
            if (x.status === 'rejected') {
                errors++;
                continue;
            }
            ok++;
            const c = x.value.belongs_to_collection;
            if (c?.id)
                collections.set(c.id, c);
        }
    }
    if (errors && !ok)
        throw fail('No se pudieron consultar colecciones en TMDB.', 502);
    const selected = sample([...collections.keys()], 12), out = [];
    for (let i = 0; i < selected.length; i += 6) {
        const batch = await Promise.allSettled(selected.slice(i, i + 6).map(id => tmdb('/collection/' + id, { language: 'es-AR' })));
        for (const x of batch) {
            if (x.status === 'rejected') {
                errors++;
                continue;
            }
            const d = x.value, items = orderedMovies(d.parts);
            if (items.length < 2)
                continue;
            out.push({ id: String(d.id), name: d.name, kind: 'saga', dynamic: 'collection', description: 'Colección TMDB · orden de estreno', image: tmdbImage(d.backdrop_path || d.poster_path, 'w780'), items });
        }
    }
    if (selected.length && !out.length && errors)
        throw fail('No se pudieron recuperar las películas de las colecciones.', 502);
    return { items: out, warning: partial || errors ? 'Algunas consultas no respondieron. Las sugerencias son parciales.' : '' };
}
// Verify a bounded batch: end of catalogue service.
return { catalogueKinds, discoverCatalogue, sampleCatalogue, agendaArt, cinemaCatalogue, seasonalCatalogue, nationalCatalogue, discoverSagas };
}
