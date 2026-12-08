import http from 'node:http';
import { clubAction } from './club.mjs';
import { annualSummary } from './annual.mjs';
import { sessionDigest, sealToken, openToken } from './persistent-session.mjs';
import { readFile } from 'node:fs/promises';
import { randomBytes, createHash, timingSafeEqual } from 'node:crypto';
import { fileURLToPath } from 'node:url';
const port = Number(process.env.PORT || 3000), origin = (process.env.APP_ORIGIN || (process.env.RENDER_EXTERNAL_URL || `http://localhost:${port}`)).replace(/\/$/, ''), originURL = new URL(origin), secure = originURL.protocol === 'https:', redirect = origin + '/auth/callback';
if (originURL.origin !== origin || (!secure && !['localhost', '127.0.0.1'].includes(originURL.hostname)))
    throw new Error('APP_ORIGIN debe ser el origen HTTPS público o localhost.');
await import('./public/groups.js');
const groups = globalThis.ShuffleGroups;
const tmdbToken = process.env.TMDB_READ_TOKEN || '';
const hostAllowed = new Set([originURL.host, ...(!secure ? [`127.0.0.1:${port}`, `localhost:${port}`] : [])]);
const originAllowed = new Set([origin, ...(!secure ? [`http://127.0.0.1:${port}`, `http://localhost:${port}`] : [])]);
const familyCode = process.env.FAMILY_ACCESS_CODE || '';
if (secure && !familyCode)
    console.warn('Recomendado: FAMILY_ACCESS_CODE para limitar acceso familiar.');
function familyAllowed(req) { if (!familyCode)
    return true; const raw = req.headers.authorization || ''; if (!raw.startsWith('Basic '))
    return false; const a = createHash('sha256').update(Buffer.from(raw.slice(6), 'base64')).digest(), b = createHash('sha256').update('shuffle:' + familyCode).digest(); return timingSafeEqual(a, b); }
const client = (process.env.TRAKT_CLIENT_ID || '').trim();
const traktUserAgent = 'Shuffle/1.5.3';
const api = 'https://api.trakt.tv', auth = 'https://auth.trakt.tv';
const awards = JSON.parse(await readFile(new URL('./awards.json', import.meta.url), 'utf8'));
const sessionKeyRaw = process.env.SESSION_ENCRYPTION_KEY || '', sessionKey = /^[a-fA-F0-9]{64}$/.test(sessionKeyRaw) ? Buffer.from(sessionKeyRaw, 'hex') : null;
const persistentSessions = !!(sessionKey && process.env.DATABASE_URL);
if (sessionKeyRaw && !sessionKey)
    console.warn('[random-media] SESSION_ENCRYPTION_KEY inválida; se usarán sesiones en memoria.');
const sessions = new Map(), images = new Map();
const random = () => randomBytes(32).toString('base64url');
setInterval(() => { for (const [id, s] of sessions)
    if (Date.now() - s.last > 7 * 86400000)
        sessions.delete(id); }, 3600000).unref();
const fail = (message, status = 400) => Object.assign(new Error(message), { status });
const enc = encodeURIComponent;
async function readJSON(r, service, path) { try {
    const raw = await r.text();
    if (!raw.trim())
        throw Error('empty');
    return JSON.parse(raw);
}
catch {
    console.warn('[upstream-json]', JSON.stringify({ service, path, status: r.status }));
    throw fail(`${service} devolvió una respuesta vacía o incompleta (${r.status}). Intentá de nuevo.`, 502);
} }
let sessionTablePromise;
async function sessionStore() { const db = await database(); if (!sessionTablePromise)
    sessionTablePromise = db.query('CREATE TABLE IF NOT EXISTS random_media_sessions (id TEXT PRIMARY KEY, token TEXT NOT NULL, expires_at TIMESTAMPTZ NOT NULL)').catch(e => { sessionTablePromise = null; throw e; }); await sessionTablePromise; return db; }
async function restoreSession(id) { if (!persistentSessions)
    return null; try {
    const db = await sessionStore(), r = await db.query('SELECT token,expires_at FROM random_media_sessions WHERE id=$1 AND expires_at>now()', [sessionDigest(id)]);
    if (!r.rowCount)
        return null;
    const token = openToken(r.rows[0].token, sessionKey);
    return { token, id, cache: new Map(), last: Date.now(), persistentUntil: new Date(r.rows[0].expires_at).getTime() };
}
catch {
    throw fail('No se pudo recuperar la sesión. Reintentá más tarde.', 503);
} }
async function persistSession(s, create = false) { if (!persistentSessions || !s.token || !s.id)
    return; try {
    const db = await sessionStore();
    if (create) {
        s.persistentUntil = Date.now() + 7 * 86400000;
        await db.query('DELETE FROM random_media_sessions WHERE expires_at<=now()');
        await db.query('INSERT INTO random_media_sessions(id,token,expires_at) VALUES($1,$2,$3)', [sessionDigest(s.id), sealToken(s.token, sessionKey), new Date(s.persistentUntil)]);
    }
    else {
        await db.query('UPDATE random_media_sessions SET token=$2 WHERE id=$1 AND expires_at>now()', [sessionDigest(s.id), sealToken(s.token, sessionKey)]);
    }
}
catch {
    throw fail('No se pudo guardar la sesión en PostgreSQL.', 503);
} }
async function revokeSession(s) { if (!persistentSessions || !s.id || !s.persistentUntil)
    return; try {
    const db = await sessionStore();
    await db.query('DELETE FROM random_media_sessions WHERE id=$1', [sessionDigest(s.id)]);
}
catch {
    throw fail('No se pudo cerrar la sesión persistente. Reintentá.', 503);
} }
function sessionCookie(id, persist = false) { return `shuffle=${id}; HttpOnly; SameSite=Lax; Path=/${secure ? '; Secure' : ''}${persist ? '; Max-Age=604800' : ''}`; }
async function session(req, res) { let id = req.headers.cookie?.match(/(?:^|;\s*)shuffle=([\w-]+)/)?.[1]; let s = id && sessions.get(id); if (s?.persistentUntil && s.persistentUntil <= Date.now()) {
    sessions.delete(id);
    s = null;
} if (!s && id && /^[\w-]{43}$/.test(id) && persistentSessions) {
    s = await restoreSession(id);
    if (s)
        sessions.set(id, s);
} if (!s) {
    if (sessions.size >= 1000)
        throw fail('Demasiadas sesiones activas.', 503);
    id = random();
    s = { id, cache: new Map(), last: Date.now() };
    sessions.set(id, s);
    res.setHeader('Set-Cookie', sessionCookie(id));
} s.last = Date.now(); return s; }
function json(res, data, status = 200) { res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(data)); }
async function token(payload) {
    const r = await fetch(auth + '/oauth/token', {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'User-Agent': traktUserAgent },
        body: JSON.stringify({ ...payload, client_id: client }), signal: AbortSignal.timeout(20000), redirect: 'error'
    });
    if (!r.ok) {
        const contentType = r.headers.get('content-type') || '';
        const body = await r.text();
        let data;
        try {
            data = JSON.parse(body);
        }
        catch { }
        const knownErrors = new Set(['invalid_request', 'invalid_client', 'invalid_grant', 'unauthorized_client', 'unsupported_grant_type', 'invalid_scope', 'access_denied', 'server_error', 'temporarily_unavailable']);
        const oauthError = knownErrors.has(data?.error) ? data.error : undefined;
        const safeHeader = (name) => { const value = r.headers.get(name) || ''; return /^[a-zA-Z0-9_.:;=+ /-]{1,160}$/.test(value) ? value : undefined; };
        console.warn('[trakt-oauth]', JSON.stringify({ endpoint: '/oauth/token', grant: payload.grant_type, status: r.status, contentType: safeHeader('content-type'), ray: safeHeader('cf-ray'), mitigated: safeHeader('cf-mitigated'), requestId: safeHeader('x-request-id'), retryAfter: safeHeader('retry-after'), oauthError, html: contentType.includes('text/html'), cloudflarePage: /cloudflare|error 1015/i.test(body) }));
        const detail = oauthError ? ' (' + oauthError + ')' : '';
        throw fail(`Trakt rechazó el intercambio de token (HTTP ${r.status})${detail}. Revisá los registros de Render antes de reintentar.`, 401);
    }
    const t = await r.json();
    if (!t.access_token)
        throw fail('Trakt no devolvió un token válido.', 502);
    return { ...t, expiresAt: Date.now() + Number(t.expires_in || 3600) * 1000 };
}
async function access(s) { if (!s.token)
    return null; if (s.token.expiresAt < Date.now() + 60000) {
    if (!s.refresh) {
        const original = s.token;
        s.refresh = token({ grant_type: 'refresh_token', refresh_token: original.refresh_token }).then(async (t) => { if (s.token === original) {
            s.token = t;
            await persistSession(s);
        } }).finally(() => delete s.refresh);
    }
    await s.refresh;
} return s.token?.access_token || null; }
async function get(s, path, { privateData = false, allowEmptyList = false } = {}) { if (!client)
    throw fail('Configurá TRAKT_CLIENT_ID antes de conectar o importar.', 503); const t = await access(s); if (privateData && !t)
    throw fail('Conectá tu cuenta de Trakt.', 401); const r = await fetch(api + path, { headers: { 'Content-Type': 'application/json', 'trakt-api-version': '2', 'trakt-api-key': client, 'User-Agent': traktUserAgent, ...(t ? { Authorization: `Bearer ${t}` } : {}) }, signal: AbortSignal.timeout(25000) }); if (!r.ok) {
    if (r.status === 429)
        throw fail('Trakt alcanzó su límite de consultas. Intentá más tarde.', 429);
    throw fail(`Trakt devolvió ${r.status}. ${r.status === 404 ? 'La lista no existe o no está disponible.' : r.status === 403 ? 'Revisá los permisos de tu app y de la lista.' : ''}`, r.status);
} if (r.status === 204 && allowEmptyList)
    return { data: [], headers: r.headers, noContent: true }; return { data: await readJSON(r, 'Trakt', path.split('?')[0]), headers: r.headers }; }
async function pages(s, path, opts = {}) { const key = path; const cached = s.cache.get(key); if (cached && Date.now() - cached.at < 120000)
    return cached.data; let all = []; for (let page = 1; page <= 1000; page++) {
    const { data, headers, noContent } = await get(s, `${path}${path.includes('?') ? '&' : '?'}page=${page}&limit=100`, opts);
    if (!Array.isArray(data))
        throw fail('Respuesta inesperada de Trakt.', 502);
    all.push(...data);
    const count = Number(headers.get('x-pagination-page-count'));
    if (noContent || (count > 0 ? page >= count : data.length < 100)) {
        s.cache.set(key, { data: all, at: Date.now() });
        return all;
    }
} throw fail('La lista supera el límite de paginación de esta versión.', 422); }
function normalize(row) { let type = row.type || (row.movie ? 'movie' : row.show ? 'show' : ''); if (!['movie', 'show'].includes(type))
    return null; const m = row[type]; if (!m?.ids?.trakt)
    return null; return { id: m.ids.trakt, tmdb: m.ids.tmdb, type, title: m.title, year: m.year, slug: m.ids.slug, runtime: m.runtime, rating: m.rating, listedAt: row.listed_at || row.created_at || null, genres: m.genres || [], overview: m.overview || '', released: m.released, poster: imageKey(m.images?.poster?.[0]), fanart: imageKey(m.images?.fanart?.[0]) }; }
function items(rows) { return rows.map(normalize).filter(Boolean); }
function listPath(raw) { let u; try {
    u = new URL(raw);
}
catch {
    throw fail('Pegá una URL completa de una lista de Trakt.');
} if (!['https:', 'http:'].includes(u.protocol) || !['app.trakt.tv', 'trakt.tv', 'www.trakt.tv'].includes(u.hostname))
    throw fail('Solo se admiten enlaces de Trakt.'); const p = u.pathname.split('/').filter(Boolean).map(decodeURIComponent); const safe = x => typeof x === 'string' && /^[a-zA-Z0-9_.-]+$/.test(x) && !['.', '..'].includes(x); if (p[0] === 'users' && safe(p[1]) && p[2] === 'lists' && safe(p[3]))
    return { path: `/users/${enc(p[1])}/lists/${enc(p[3])}`, name: p[3].replaceAll('-', ' ') }; if (p[0] === 'users' && safe(p[1]) && p[2] === 'watchlist')
    return { path: `/users/${enc(p[1])}/watchlist`, name: `Watchlist de ${p[1]}`, watch: true }; if (p[0] === 'lists' && /^\d+$/.test(p[1] || ''))
    return { path: `/lists/${p[1]}`, name: `Lista ${p[1]}` }; throw fail('Usá un enlace /users/usuario/lists/lista o /lists/ID de Trakt.'); }
async function body(req) { let raw = ''; for await (const b of req) {
    raw += b;
    if (raw.length > 100000)
        throw fail('Solicitud demasiado grande.', 413);
} try {
    return JSON.parse(raw || '{}');
}
catch {
    throw fail('JSON inválido.');
} }
function imageKey(value) { if (!value)
    return null; try {
    const u = new URL(value.startsWith('https://') ? value : 'https://' + value);
    if (u.protocol !== 'https:' || !(/^(?:walter[\w-]*|media)\.trakt\.tv$/.test(u.hostname)) || !u.pathname.startsWith('/images/'))
        return null;
    const key = createHash('sha256').update(u.href).digest('hex');
    if (!images.has(key))
        images.set(key, { url: u.href });
    return '/api/image/' + key;
}
catch {
    return null;
} }
function resumeItems(shows) { return shows.flatMap(row => { const item = normalize({ type: 'show', show: row.show }); if (!item || !Array.isArray(row.seasons))
    return []; const aired = Number(row.show.aired_episodes); const reset = Date.parse(row.reset_at || ''); const watched = new Set(row.seasons.filter(s => s.number > 0).flatMap(s => (s.episodes || []).filter(e => e.plays > 0 && (!Number.isFinite(reset) || Date.parse(e.last_watched_at) >= reset)).map(e => `${s.number}:${e.number}`))).size; const last = Date.parse(row.last_watched_at); if (!Number.isFinite(last) || !Number.isFinite(aired) || watched < 1 || watched >= aired)
    return []; return [{ ...item, resume: { watched, aired, lastWatched: row.last_watched_at } }]; }); }
async function awardItems(s, kind) { const set = awards[kind]; const cacheKey = 'awards:' + kind; const hit = s.cache.get(cacheKey); if (hit && Date.now() - hit.at < 3600000)
    return hit.data; const out = [], missing = []; for (const a of set.items) {
    let match = null;
    const norm = x => String(x || '').normalize('NFKD').replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
    for (const q of [...new Set([a.title, a.query].filter(Boolean))]) {
        const { data } = await get(s, `/search/${set.type}?query=${enc(q)}&years=${a.year}&extended=full&limit=20`);
        const row = data.find(r => { const m = r[set.type]; return m?.year === a.year && [a.title, a.query].filter(Boolean).some(t => [m.title, m.original_title].some(v => norm(v) === norm(t))); });
        if (row) {
            match = normalize(row);
            break;
        }
    }
    if (match)
        out.push({ ...match, award: { year: set.year, category: a.category, winner: a.winner } });
    else
        missing.push(a.title);
} const data = { items: out, warning: missing.length ? 'No se encontraron coincidencias exactas para: ' + missing.join(', ') : '' }; s.cache.set(cacheKey, { at: Date.now(), data }); return data; }
const tmdbCache = new Map();
const tmdbPending = new Map();
let tmdbActive = 0;
const tmdbQueue = [];
async function withTmdbSlot(task) { if (tmdbActive >= 8) {
    if (tmdbQueue.length >= 80)
        throw fail('Shuffle está recibiendo muchas consultas. Volvé a intentar en unos segundos.', 503);
    await new Promise((resolve, reject) => { const entry = { resolve: () => { clearTimeout(timer); resolve(); } }; const timer = setTimeout(() => { const i = tmdbQueue.indexOf(entry); if (i >= 0)
        tmdbQueue.splice(i, 1); reject(fail('La consulta está en espera. Volvé a intentar.', 503)); }, 15000); tmdbQueue.push(entry); });
}
else
    tmdbActive++; try {
    return await task();
}
finally {
    const next = tmdbQueue.shift();
    if (next)
        next.resolve();
    else
        tmdbActive--;
} }
async function tmdb(path, params = {}) {
    if (!tmdbToken)
        throw fail('Configurá TMDB_READ_TOKEN para esta función.', 503);
    const key = path + '?' + new URLSearchParams(Object.entries(params).sort());
    const hit = tmdbCache.get(key);
    if (hit && Date.now() - hit.at < 3600000)
        return hit.data;
    if (tmdbPending.has(key))
        return tmdbPending.get(key);
    const job = withTmdbSlot(async () => { const r = await fetch('https://api.themoviedb.org/3' + key, { headers: { Authorization: 'Bearer ' + tmdbToken, Accept: 'application/json' }, signal: AbortSignal.timeout(10000) }); if (!r.ok)
        throw fail('TMDB devolvió ' + r.status, r.status); const data = await readJSON(r, 'TMDB', path); if (tmdbCache.size >= 1800)
        tmdbCache.delete(tmdbCache.keys().next().value); tmdbCache.set(key, { data, at: Date.now() }); return data; });
    tmdbPending.set(key, job);
    try {
        return await job;
    }
    finally {
        tmdbPending.delete(key);
    }
}
const tmdbImage = (p, size) => typeof p === 'string' && /^\/[a-zA-Z0-9_.-]+$/.test(p) ? 'https://image.tmdb.org/t/p/' + size + p : null;
const dateOf = x => x.release_date || x.first_air_date || '';
const released = x => /^\d{4}-\d{2}-\d{2}$/.test(dateOf(x)) && dateOf(x) <= new Date().toISOString().slice(0, 10) && !x.adult;
function tmdbRow(x, type) { return { id: 'tmdb-' + x.id, tmdb: x.id, tmdbOnly: true, type, title: x.title || x.name, countries: [...new Set([...(x.origin_country || []), ...(x.production_countries || []).map(c => c.iso_3166_1)].filter(c => /^[A-Z]{2}$/.test(c)))], year: Number(dateOf(x).slice(0, 4)), rating: x.vote_count > 0 ? x.vote_average : undefined, overview: x.overview || '', poster: tmdbImage(x.poster_path, 'w342'), fanart: tmdbImage(x.backdrop_path, 'w1280'), runtime: x.runtime || x.episode_run_time?.[0] || undefined, genres: (x.genre_ids || x.genres?.map(g => g.id) || []).map(id => ({ 28: 'action', 12: 'adventure', 16: 'animation', 35: 'comedy', 80: 'crime', 99: 'documentary', 18: 'drama', 10751: 'family', 14: 'fantasy', 36: 'history', 27: 'horror', 10402: 'music', 9648: 'mystery', 10749: 'romance', 878: 'science-fiction', 53: 'thriller', 10752: 'war', 37: 'western', 10765: 'science-fiction', 10759: 'action' }[id])).filter(Boolean).concat((x.genre_ids || x.genres?.map(g => g.id) || []).includes(10759) ? ['adventure'] : [], (x.genre_ids || x.genres?.map(g => g.id) || []).includes(10765) ? ['fantasy'] : [], (x.genre_ids || x.genres?.map(g => g.id) || []).includes(10768) ? ['war'] : []) }; }
function orderedMovies(rows) { return [...new Map((rows || []).filter(released).map(x => [x.id, x])).values()].sort((a, b) => dateOf(a).localeCompare(dateOf(b))).map(x => tmdbRow(x, 'movie')); }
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
async function seasonalCatalogue(u) {
    const season = u.searchParams.get('season') || 'christmas', raw = u.searchParams.get('page') || '1';
    const keywords = { christmas: ['christmas', 'christmas eve'], halloween: ['halloween'], romance: ["valentine's day"], summer: ['summer vacation', 'summer holiday'], autumn: ['autumn', 'fall season'], winter: ['winter', 'snow'], spring: ['spring'] };
    if (!Object.hasOwn(keywords, season) || !/^\d+$/.test(raw) || Number(raw) < 1 || Number(raw) > 500)
        throw fail('Temporada o página inválida.');
    const results = await Promise.all(keywords[season].map(query => tmdb('/search/keyword', { query, page: '1' })));
    const names = new Set(keywords[season]);
    const ids = [...new Set(results.flatMap(d => (d.results || []).filter(x => names.has(String(x.name).toLowerCase()) && Number.isInteger(x.id) && x.id > 0).map(x => x.id)))];
    if (!ids.length)
        throw fail('No se encontraron etiquetas para esta temporada.', 502);
    const page = Number(raw), d = await tmdb('/discover/movie', { language: 'es-AR', include_adult: 'false', with_keywords: ids.join('|'), sort_by: 'popularity.desc', 'primary_release_date.lte': new Date().toISOString().slice(0, 10), page: raw });
    return { items: (d.results || []).filter(released).map(x => tmdbRow(x, 'movie')), page, more: page < Math.min(500, Number(d.total_pages) || 0) };
}
async function nationalCatalogue(u, rand = Math.random) {
    const country = u.searchParams.get('country') || 'AR', decade = u.searchParams.get('decade') || '', rawPage = u.searchParams.get('page');
    if (!/^[A-Z]{2}$/.test(country))
        throw fail('País inválido.');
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
        page = 1 + Math.floor(rand() * max);
        if (page !== 1)
            d = await tmdb('/discover/movie', { ...params, page: String(page) });
    }
    const totalPages = Math.max(0, Number(d.total_pages) || 0);
    return { items: (d.results || []).filter(released).map(x => tmdbRow(x, 'movie')), page, more: page < Math.min(500, totalPages), total: Number.isSafeInteger(d.total_results) && d.total_results >= 0 ? d.total_results : null, pageLimit: totalPages > 500 };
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
// Verify a bounded batch of saved titles against the selected provider, not just its first page.
// Verify a bounded batch
// One TMDB request per saved title returns both its artwork and regional availability.
const providerIds = x => [...new Set(['flatrate', 'free', 'ads'].flatMap(k => (x?.[k] || []).map(y => String(y.provider_id))))];
function contentWarnings(data) {
    const raw = data?.keywords?.keywords ?? data?.keywords?.results;
    if (!Array.isArray(raw))
        return { status: 'unknown', labels: [] };
    const tags = raw.map(x => String(x?.name || '').toLowerCase().replace(/[-_]/g, ' '));
    const categories = [
        ['Muerte o daño a animales', /\b(animal cruelty|animal abuse|animal death|animal killing|animal torture|dog death|death of a dog|death of an animal|dog dies|cat dies|dead dog|dead cat|animal violence)\b/],
        ['Suicidio', /\b(suicide|suicidal|suicidality)\b/], ['Autolesiones', /\b(self harm|self injury|self mutilation|self inflicted injury|self cutting)\b/],
        ['Violencia sexual', /\b(rape|sexual assault|sexual abuse|sexual violence|sexual harassment)\b/],
        ['Violencia doméstica', /\b(domestic violence|domestic abuse|intimate partner violence)\b/],
        ['Maltrato infantil', /\b(child abuse|child neglect|child cruelty)\b/],
        ['Muerte de un menor', /\b(child death|death of a child|dead child|infant death)\b/],
        ['Duelo o pérdida', /\b(grief|bereavement|loss of a loved one|death of a parent)\b/],
        ['Violencia gráfica o tortura', /\b(gore|graphic violence|torture|body horror)\b/],
        ['Trastornos de la conducta alimentaria', /\b(eating disorder|anorexia|bulimia)\b/],
        ['Consumo problemático de sustancias', /\b(drug addiction|substance abuse|alcoholism|overdose)\b/],
        ['Discriminación', /\b(racism|homophobia|transphobia|racial discrimination)\b/],
        ['Pérdida gestacional', /\b(miscarriage|stillbirth|pregnancy loss)\b/],
        ['Luces intermitentes', /\b(strobe light|flashing lights|photosensitivity)\b/]
    ];
    const labels = categories.filter(([_, pattern]) => tags.some(t => pattern.test(t))).map(([label]) => label);
    return { status: labels.length ? 'signals' : raw.length ? 'no-signals' : 'unknown', labels };
}
async function mediaExtras(type, id) { const d = await tmdb('/' + (type === 'movie' ? 'movie' : 'tv') + '/' + id, { language: 'es-AR', append_to_response: 'watch/providers,videos,keywords,credits', include_video_language: 'es,en' }); const ar = d['watch/providers']?.results?.AR; const services = [...new Map(['flatrate', 'free', 'ads'].flatMap(k => (ar?.[k] || []).map(x => [x.provider_id, { id: String(x.provider_id), name: x.provider_name, logo: tmdbImage(x.logo_path, 'w92') }])).map(x => x)).values()]; const video = (d.videos?.results || []).filter(x => x.site === 'YouTube' && x.type === 'Trailer' && /^[A-Za-z0-9_-]{11}$/.test(x.key)).sort((a, b) => Number(!!b.official) - Number(!!a.official))[0]; return { ...tmdbRow(d, type), contentWarnings: contentWarnings(d), originalTitle: d.original_title || d.original_name || '', directors: [...new Set((d.credits?.crew || []).filter(x => x.job === 'Director').map(x => x.name))].slice(0, 5), cast: (d.credits?.cast || []).slice(0, 6).map(x => x.name), status: d.status || '', services, providerIds: providerIds(ar), availabilityKnown: !!d['watch/providers']?.results, trailer: video ? 'https://www.youtube.com/watch?v=' + video.key : null }; }
async function providerMatches(s, req) {
    if (!s.token)
        throw fail('Conectá Trakt para usar el modo personal.', 401);
    const b = await body(req);
    const id = String(b.provider || '');
    if (!/^\d{1,10}$/.test(id) || !Array.isArray(b.items) || b.items.length > 8 || b.items.some(x => !x || !['movie', 'show'].includes(x.type) || !/^\d{1,10}$/.test(String(x.tmdb))))
        throw fail('Selección de títulos inválida.');
    const checks = await Promise.allSettled(b.items.map(async (x) => { const d = await mediaExtras(x.type, x.tmdb); if (!d.availabilityKnown)
        throw fail('Disponibilidad sin confirmar.', 502); return d; }));
    const matched = checks.flatMap((r, i) => r.status === 'fulfilled' && r.value.providerIds.includes(id) ? [{ ...r.value, type: b.items[i].type, tmdb: b.items[i].tmdb }] : []);
    return { matches: matched.map(x => x.type + ':tmdb-' + x.tmdb), items: matched, unknown: checks.filter(x => x.status === 'rejected').length, failed: b.items.filter((_, i) => checks[i].status === 'rejected') };
}
async function featuredShelves() { const [movies, people] = await Promise.all([tmdb('/movie/popular', { language: 'es-AR', page: '1' }), tmdb('/person/popular', { language: 'es-AR', page: '1' })]); const seeds = (movies.results || []).filter(released).slice(0, 10); const details = await Promise.allSettled(seeds.map(x => tmdb('/movie/' + x.id, { language: 'es-AR', append_to_response: 'credits' }))); const sagas = new Map(), directors = new Map(); for (const r of details) {
    if (r.status !== 'fulfilled')
        continue;
    const d = r.value, c = d.belongs_to_collection;
    if (c?.id)
        sagas.set(c.id, { id: c.id, name: c.name, kind: 'saga', dynamic: 'collection', description: 'Saga según TMDB · orden de estreno', image: tmdbImage(c.backdrop_path || c.poster_path || d.backdrop_path || d.poster_path, 'w780'), items: [] });
    for (const person of (d.credits?.crew || []).filter(x => x.job === 'Director'))
        directors.set(person.id, { id: person.id, name: person.name, kind: 'director', dynamic: 'director', description: 'Filmografía según TMDB', image: tmdbImage(person.profile_path, 'w342'), items: [] });
} for (const x of (people.results || []).filter(x => x.known_for_department === 'Directing' && !x.adult)) {
    directors.set(x.id, { id: x.id, name: x.name, kind: 'director', dynamic: 'director', description: 'Filmografía según TMDB', image: tmdbImage(x.profile_path, 'w342'), items: [] });
} return { sagas: [...sagas.values()].slice(0, 8), directors: [...directors.values()].slice(0, 10) }; }
async function tmdbDetail(type, id) { return mediaExtras(type, id); }
async function searchTitles(u) { const q = (u.searchParams.get('q') || '').trim(), type = u.searchParams.get('type') || 'all', page = Number(u.searchParams.get('page') || 1); if (q.length < 2 || q.length > 100 || !['all', 'movie', 'show'].includes(type) || !Number.isInteger(page) || page < 1 || page > 50)
    throw fail('Búsqueda inválida.'); const d = await tmdb('/search/' + (type === 'all' ? 'multi' : type === 'movie' ? 'movie' : 'tv'), { query: q, language: 'es-AR', include_adult: 'false', page: String(page) }); const items = (d.results || []).filter(x => !x.adult && Number.isInteger(x.id) && (type !== 'all' || ['movie', 'tv'].includes(x.media_type))).map(x => tmdbRow(x, type === 'all' ? (x.media_type === 'tv' ? 'show' : 'movie') : type)).filter(x => x.title); return { items, page, more: page < Math.min(50, Number(d.total_pages) || 1) }; }
async function groupSearch(u) { const kind = u.searchParams.get('kind'), q = (u.searchParams.get('q') || '').trim(); if (!['collection', 'director'].includes(kind) || !q || q.length > 80)
    throw fail('Búsqueda inválida.'); const d = await tmdb('/search/' + (kind === 'collection' ? 'collection' : 'person'), { query: q, language: 'es-AR', include_adult: 'false' }); return { items: (d.results || []).filter(x => !x.adult).slice(0, 8).map(x => ({ id: x.id, name: x.name, detail: kind === 'director' ? x.known_for_department : '', image: tmdbImage(kind === 'director' ? x.profile_path : (x.poster_path || x.backdrop_path), 'w342') })) }; }
async function groupData(s, u) {
    const kind = u.searchParams.get('kind'), id = u.searchParams.get('id');
    if (!['curated', 'platform', 'director', 'collection'].includes(kind))
        throw fail('Colección inválida.');
    if (kind === 'curated') {
        const g = groups.find(x => x.id === id && x.kind !== 'platform');
        if (!g)
            throw fail('Colección inválida.');
        if (tmdbToken) {
            if (g.kind === 'saga' && g.items.every(x => x.type === 'movie')) {
                const seed = await tmdb('/movie/' + g.items[0].tmdb, { language: 'es-AR' });
                if (seed.belongs_to_collection?.id) {
                    const d = await tmdb('/collection/' + seed.belongs_to_collection.id, { language: 'es-AR' });
                    return { items: orderedMovies(d.parts), warning: 'Saga actualizada por TMDB, orden de estreno.' };
                }
            }
            if (g.kind === 'director') {
                const search = await tmdb('/search/person', { query: g.name, include_adult: 'false', language: 'es-AR' });
                const hit = search.results?.find(x => x.name.toLowerCase() === g.name.toLowerCase() && x.known_for_department === 'Directing') || search.results?.find(x => x.name.toLowerCase() === g.name.toLowerCase());
                if (hit) {
                    const d = await tmdb('/person/' + hit.id + '/movie_credits', { language: 'es-AR' });
                    return { items: orderedMovies((d.crew || []).filter(x => x.job === 'Director')), warning: 'Filmografía de películas dirigida, actualizada por TMDB.' };
                }
            }
            const rows = await Promise.allSettled(g.items.map(async (x) => { const d = await tmdb('/' + (x.type === 'movie' ? 'movie' : 'tv') + '/' + x.tmdb, { language: 'es-AR' }); return released(d) ? tmdbRow(d, x.type) : null; }));
            return { items: rows.flatMap(r => r.status === 'fulfilled' && r.value ? [r.value] : []), warning: 'Selección editorial; fichas actualizadas por TMDB.' + (rows.some(r => r.status === 'rejected') ? ' Algunas fichas no pudieron cargarse.' : '') };
        }
        const out = [], missing = [];
        for (const x of g.items) {
            const { data } = await get(s, `/search/tmdb/${x.tmdb}?type=${x.type}&extended=full`);
            const row = data.find(r => r[x.type]?.ids?.tmdb === x.tmdb);
            const item = row && normalize(row);
            if (item)
                out.push(item);
            else
                missing.push(x.title);
        }
        return { items: out, warning: 'Selección fija sin TMDB.' + (missing.length ? ' Sin coincidencias: ' + missing.join(', ') : '') };
    }
    if (kind === 'platform') {
        if (/^\d+$/.test(id || ''))
            return providerTitles(id, u.searchParams.get('page'));
        const g = groups.find(x => x.id === id && x.kind === 'platform');
        if (!g?.provider)
            throw fail('Plataforma inválida.');
        return providerTitles(String(g.provider), u.searchParams.get('page'));
    }
    if (!/^\d+$/.test(id || ''))
        throw fail('ID inválido.');
    const d = await tmdb(kind === 'collection' ? '/collection/' + id : '/person/' + id + '/movie_credits', { language: 'es-AR' });
    const rows = kind === 'collection' ? d.parts : (d.crew || []).filter(x => x.job === 'Director');
    const unique = [...new Map((rows || []).filter(released).map(x => [x.id, x])).values()].sort((a, b) => dateOf(a).localeCompare(dateOf(b)));
    return { items: unique.map(x => tmdbRow(x, 'movie')), warning: kind === 'director' ? 'Filmografía de películas con crédito Director; no incluye episodios de TV.' : 'Solo títulos estrenados con fecha conocida.' };
}
async function tmdbAwards(kind) { const set = awards[kind], type = set.type === 'movie' ? 'movie' : 'tv', out = [], missing = []; const norm = x => String(x || '').normalize('NFKD').replace(/[^a-zA-Z0-9]/g, '').toLowerCase(); let failures = 0; for (let i = 0; i < set.items.length; i += 6) {
    const batch = await Promise.allSettled(set.items.slice(i, i + 6).map(async (a) => { for (const q of [...new Set([a.query, a.title].filter(Boolean))]) {
        const d = await tmdb('/search/' + type, { query: q, language: 'en-US', include_adult: 'false', ...(type === 'movie' ? { year: String(a.year) } : { first_air_date_year: String(a.year) }) });
        const hit = (d.results || []).find(x => released(x) && Number(dateOf(x).slice(0, 4)) === a.year && [a.title, a.query].filter(Boolean).some(t => [x.title, x.name, x.original_title, x.original_name].some(v => norm(v) === norm(t))));
        if (hit)
            return { ...tmdbRow(hit, set.type), award: { year: set.year, category: a.category, winner: a.winner } };
    } return null; }));
    batch.forEach((x, j) => { if (x.status === 'fulfilled' && x.value)
        out.push(x.value);
    else {
        missing.push(set.items[i + j].title);
        if (x.status === 'rejected')
            failures++;
    } });
} if (failures === set.items.length)
    throw fail('No se pudo consultar la colección de premios en TMDB.', 502); return { items: out, warning: missing.length ? 'Sin coincidencia o consulta fallida: ' + missing.join(', ') : '' }; }
async function syncPart(s, u) {
    const kind = u.searchParams.get('kind'), page = Number(u.searchParams.get('page') || 1);
    const paths = { watchlist: '/sync/watchlist?extended=full', personal: '/users/me/lists/personal', liked: '/users/likes/lists', movies: '/sync/watched/movies', shows: '/sync/watched/shows', resume: '/sync/watched/shows?extended=progress' };
    if (!Object.hasOwn(paths, kind) || !Number.isInteger(page) || page < 1 || page > 1000)
        throw fail('Página inválida.');
    const limit = kind === 'resume' ? 20 : 50;
    const fetchPage = path => get(s, path + (path.includes('?') ? '&' : '?') + 'page=' + page + '&limit=' + limit, { privateData: true, allowEmptyList: kind === 'personal' || kind === 'liked' });
    let response;
    try {
        response = await fetchPage(paths[kind]);
    }
    catch (e) {
        if (kind === 'personal' && e.status === 404)
            response = await fetchPage('/users/me/lists');
        else
            throw e;
    }
    const { data, headers, noContent } = response;
    if (!Array.isArray(data))
        throw fail('Respuesta inesperada de Trakt.', 502);
    const count = Number(headers.get('x-pagination-page-count')), actual = Number(headers.get('x-pagination-limit')) || limit;
    const more = !noContent && (count > 0 ? page < count : data.length >= actual);
    if (kind === 'watchlist')
        return { items: items(data), more };
    if (kind === 'personal' || kind === 'liked')
        return { items: data.map(x => x.list || x).filter(x => x.ids?.trakt).map(x => ({ id: String(x.ids.trakt), name: x.name, count: x.item_count, kind: kind === 'personal' ? 'own' : 'liked' })), more };
    if (kind === 'resume')
        return { items: resumeItems(data), more };
    const type = kind === 'movies' ? 'movie' : 'show';
    return { items: data.flatMap(x => { const ids = x[type]?.ids; return ids?.trakt ? [type + ':' + ids.trakt, ...(ids.tmdb ? [type + ':tmdb-' + ids.tmdb] : [])] : []; }), more, missingIds: data.some(x => !x[type]?.ids?.tmdb) };
}
async function providerDirectory() {
    const found = new Map();
    const results = await Promise.allSettled(['movie', 'tv'].map(type => tmdb('/watch/providers/' + type, { watch_region: 'AR', language: 'es-AR' })));
    if (results.every(x => x.status === 'rejected'))
        throw results[0].reason;
    for (const r of results) {
        if (r.status !== 'fulfilled')
            continue;
        for (const p of r.value.results || []) {
            if (!p.provider_id || !p.provider_name)
                continue;
            found.set(p.provider_id, { id: String(p.provider_id), name: p.provider_name, kind: 'platform', dynamic: 'platform', description: 'Argentina · suscripción, gratis o con publicidad', image: tmdbImage(p.logo_path, 'w185'), priority: p.display_priorities?.AR ?? p.display_priority ?? 999, items: [] });
        }
    }
    return { items: [...found.values()].sort((a, b) => a.priority - b.priority || a.name.localeCompare(b.name)), warning: results.some(x => x.status === 'rejected') ? 'Directorio parcial: una consulta falló.' : '' };
}
async function providerTitles(id, rawPage) { const page = Number(rawPage || 1); if (!Number.isInteger(page) || page < 1 || page > 500)
    throw fail('Página inválida.'); const jobs = ['movie', 'tv'].map(async (type) => { const params = { watch_region: 'AR', with_watch_providers: id, with_watch_monetization_types: 'flatrate|free|ads', sort_by: 'popularity.desc', include_adult: 'false', language: 'es-AR', page: String(page) }; const first = page > 1 ? await tmdb('/discover/' + type, { ...params, page: '1' }) : null; if (first && page > Math.min(500, Number(first.total_pages) || 0))
    return { items: [], more: false, total: Number(first.total_results) || 0 }; const d = await tmdb('/discover/' + type, params); return { items: (d.results || []).filter(released).map(x => tmdbRow(x, type === 'movie' ? 'movie' : 'show')), more: page < Math.min(500, Number(d.total_pages) || 0), total: Number(d.total_results) || 0 }; }); const results = await Promise.allSettled(jobs), ok = results.filter(x => x.status === 'fulfilled'); if (!ok.length)
    throw fail('No se pudo consultar la plataforma. Reintentá.', 502); const partial = ok.length !== results.length; return { items: ok.flatMap(x => x.value.items), more: partial || ok.some(x => x.value.more), partial, total: partial ? null : ok.reduce((n, x) => n + x.value.total, 0), warning: partial ? 'Una parte del catálogo no respondió. Reintentá esta página.' : 'Disponibilidad en Argentina · TMDB/JustWatch.' }; }
async function browseGroups(u) {
    const page = Number(u.searchParams.get('page') || 1), genre = u.searchParams.get('genre') || '', sort = u.searchParams.get('sort') === 'top' ? 'vote_average.desc' : 'popularity.desc';
    if (!Number.isInteger(page) || page < 1 || page > 50 || genre && !/^\d+$/.test(genre))
        throw fail('Filtro inválido.');
    const params = { language: 'es-AR', page: String(page), sort_by: sort, include_adult: 'false', 'vote_count.gte': sort === 'vote_average.desc' ? '300' : '30', ...(genre ? { with_genres: genre } : {}) };
    const seed = await tmdb('/discover/movie', params);
    const sagas = new Map(), directors = new Map();
    const rows = (seed.results || []).filter(released);
    for (let i = 0; i < rows.length; i += 5) {
        const batch = await Promise.allSettled(rows.slice(i, i + 5).map(x => tmdb('/movie/' + x.id, { language: 'es-AR', append_to_response: 'credits' })));
        for (const r of batch) {
            if (r.status !== 'fulfilled')
                continue;
            const d = r.value, c = d.belongs_to_collection;
            if (c?.id)
                sagas.set(c.id, { id: String(c.id), name: c.name, kind: 'saga', dynamic: 'collection', description: 'Colección TMDB · orden de estreno', image: tmdbImage(c.backdrop_path || c.poster_path || d.backdrop_path || d.poster_path, 'w780'), items: [] });
            for (const x of (d.credits?.crew || []).filter(x => x.job === 'Director'))
                directors.set(x.id, { id: String(x.id), name: x.name, kind: 'director', dynamic: 'director', description: 'Filmografía TMDB', image: tmdbImage(x.profile_path, 'w342'), items: [] });
        }
    }
    return { sagas: [...sagas.values()], directors: [...directors.values()], more: page < Math.min(50, Number(seed.total_pages || 1)) };
}
const rooms = new Map();
function removeRoomMember(s) { for (const [code, room] of rooms)
    if (room.members.some(m => m.session === s))
        rooms.delete(code); }
setInterval(() => { for (const [code, room] of rooms)
    if (room.expires <= Date.now() || room.members.some(m => !m.session.token))
        rooms.delete(code); }, 60000).unref();
async function roomSnapshot(s) { const { data } = await get(s, '/users/settings', { privateData: true }); const name = data.user?.username || data.username; if (!name)
    throw fail('No se pudo verificar tu cuenta.', 502); const seen = new Set(); let missing = false; await Promise.all(['movies', 'shows'].map(async (kind) => { for (let page = 1; page <= 1000; page++) {
    const d = await syncPart(s, new URL('http://local/?kind=' + kind + '&page=' + page));
    d.items.forEach(x => seen.add(x));
    missing ||= !!d.missingIds;
    if (!d.more)
        return;
} throw fail('Historial demasiado extenso.', 422); })); return { session: s, name, seen, missing }; }
async function roomAction(s, req) { if (!s.token)
    throw fail('Conectá Trakt.', 401); const b = await body(req), action = b.action, code = String(b.code || ''); if (!['create', 'join', 'leave', 'draw'].includes(action))
    throw fail('Acción inválida.'); if (action === 'leave') {
    removeRoomMember(s);
    return { ok: true };
} if (action === 'create') {
    if (rooms.size >= 100)
        throw fail('Demasiadas salas activas.', 503);
    const member = await roomSnapshot(s);
    if (!s.token)
        throw fail('Sesión cerrada.', 401);
    removeRoomMember(s);
    const code = randomBytes(6).toString('hex').toUpperCase();
    rooms.set(code, { members: [member], expires: Date.now() + 1800000, last: null });
    return { code, count: 1 };
} if (!/^[A-F0-9]{12}$/.test(code))
    throw fail('Código de sala inválido.'); const room = rooms.get(code); if (!room || room.expires <= Date.now() || room.members.some(m => !m.session.token))
    throw fail('Sala vencida o no disponible.', 404); if (action === 'join') {
    if (room.members.some(m => m.session === s))
        return { code, count: room.members.length };
    if (room.members.length >= 2)
        throw fail('La sala ya está completa.', 409);
    const member = await roomSnapshot(s);
    if (!s.token || rooms.get(code) !== room || room.members.length >= 2 || room.expires <= Date.now())
        throw fail('La sala cambió. Volvé a intentar.', 409);
    if (room.members.some(m => m.name.toLowerCase() === member.name.toLowerCase()))
        throw fail('Usá otra cuenta de Trakt.', 409);
    removeRoomMember(s);
    room.members.push(member);
    return { code, count: 2 };
} if (!room.members.some(m => m.session === s))
    throw fail('No pertenecés a esta sala.', 403); if (room.members.length !== 2)
    throw fail('Falta que la otra persona se una.', 409); if (room.drawing)
    throw fail('Ya hay un sorteo en curso.', 409); room.drawing = true; try {
    const seen = new Set(room.members.flatMap(m => [...m.seen]));
    for (let i = 0; i < 3; i++) {
        const d = await sampleCatalogue(new URL('http://local/?type=all'));
        const rows = d.items.filter(x => x.tmdb && !seen.has(x.type + ':tmdb-' + x.tmdb) && room.last !== x.type + ':tmdb-' + x.tmdb);
        if (rows.length) {
            const x = rows[Math.floor(Math.random() * rows.length)];
            if (rooms.get(code) !== room || room.expires <= Date.now() || room.members.some(m => !m.session.token))
                throw fail('La sala cambió.', 409);
            room.last = x.type + ':tmdb-' + x.tmdb;
            return { item: x, missing: room.members.some(m => m.missing) };
        }
    }
    throw fail('No encontramos coincidencias en estas muestras. Probá otra vez.', 404);
}
finally {
    room.drawing = false;
} }
async function accountIdentity(s) { const original = s.token; if (!original)
    throw fail('Conectá Trakt.', 401); const { data } = await get(s, '/users/settings', { privateData: true }); if (!s.token)
    throw fail('Sesión cerrada.', 401); const u = data.user || data; if (!u.username)
    throw fail('No se pudo identificar la cuenta.', 502); return u; }
let dbPoolPromise;
async function database() { if (!process.env.DATABASE_URL)
    throw fail('PostgreSQL no configurado.', 503); if (!dbPoolPromise)
    dbPoolPromise = (async () => { const { Pool } = await import('pg'); const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 4, connectionTimeoutMillis: 5000, statement_timeout: 8000 }); pool.on('error', () => console.warn('[shuffle-db] conexión interrumpida')); try {
        await pool.query('CREATE TABLE IF NOT EXISTS shuffle_preferences (account TEXT PRIMARY KEY, data JSONB NOT NULL, revision INTEGER NOT NULL DEFAULT 1, updated_at TIMESTAMPTZ NOT NULL DEFAULT now())');
        return pool;
    }
    catch {
        await pool.end().catch(() => { });
        throw Error('No se pudo inicializar PostgreSQL.');
    } })().catch(e => { dbPoolPromise = null; throw e; }); return dbPoolPromise; }
async function cloudPreferences(s, req) { const u = await accountIdentity(s), account = String(u.ids?.uuid || u.ids?.trakt || u.username.toLowerCase()); const db = await database(); if (req.method === 'GET') {
    const r = await db.query('SELECT data,revision FROM shuffle_preferences WHERE account=$1', [account]);
    return r.rows[0] || { data: null, revision: 0 };
} if (req.method !== 'POST')
    throw fail('Método no permitido.', 405); const b = await body(req); if (!Number.isInteger(b.revision) || b.revision < 0 || !b.data || typeof b.data !== 'object' || Array.isArray(b.data))
    throw fail('Preferencias inválidas.'); const d = b.data; const safe = { avoidWarnings: Array.isArray(d.avoidWarnings) ? d.avoidWarnings.filter(x => typeof x === 'string' && x.length <= 100).slice(0, 14) : [], avoidUnknown: !!d.avoidUnknown, nationalCountry: /^[A-Z]{2}$/.test(d.nationalCountry || '') ? d.nationalCountry : 'AR', nationalGoal: Number.isInteger(d.nationalGoal) && d.nationalGoal >= 1 && d.nationalGoal <= 10000 ? d.nationalGoal : 50, subs: Array.isArray(d.subs) ? d.subs.filter(x => /^\d{1,10}$/.test(String(x))).slice(0, 20).map(String) : [], countries: Array.isArray(d.countries) ? d.countries.filter(x => /^[A-Z]{2}$/.test(x)).slice(0, 250) : [], theme: ['tinto', 'midnight-show', 'video-90', 'club', 'after-hours', 'violet', 'cinema-noir'].includes(d.theme) ? d.theme : 'tinto', complete: !!d.complete, only: !!d.only, blocked: cleanMedia(d.blocked, 200), history: cleanMedia(d.history, 50) }; const r = b.revision === 0 ? await db.query('INSERT INTO shuffle_preferences(account,data) VALUES($1,$2) ON CONFLICT DO NOTHING RETURNING revision', [account, JSON.stringify(safe)]) : await db.query('UPDATE shuffle_preferences SET data=$2,revision=revision+1,updated_at=now() WHERE account=$1 AND revision=$3 RETURNING revision', [account, JSON.stringify(safe), b.revision]); if (!r.rowCount)
    throw fail('Otra sesión modificó las preferencias. Volvé a sincronizar antes de guardar.', 409); return { revision: r.rows[0].revision }; }
function cleanMedia(rows, max) { return (Array.isArray(rows) ? rows : []).filter(x => x && ['movie', 'show'].includes(x.type) && (/^(?:tmdb-)?\d{1,10}$/.test(String(x.id)) || /^\d{1,10}$/.test(String(x.tmdb)))).slice(0, max).map(x => ({ type: x.type, id: String(x.id || 'tmdb-' + x.tmdb), tmdb: /^\d{1,10}$/.test(String(x.tmdb)) ? Number(x.tmdb) : null, title: String(x.title || '').slice(0, 160), year: Number(x.year) || null })); }
async function insights(s) { const rows = await pages(s, '/sync/watched/movies?extended=full', { privateData: true }); const shows = await pages(s, '/sync/watched/shows', { privateData: true }); const genres = {}, decades = {}, countries = {}; let minutes = 0, knownRuntime = 0; for (const r of rows) {
    const x = r.movie || {};
    if (x.runtime > 0) {
        minutes += x.runtime;
        knownRuntime++;
    }
    for (const g of x.genres || [])
        genres[g] = (genres[g] || 0) + 1;
    if (x.year) {
        const d = Math.floor(x.year / 10) * 10;
        decades[d] = (decades[d] || 0) + 1;
    }
    if (x.country)
        countries[x.country.toUpperCase()] = (countries[x.country.toUpperCase()] || 0) + 1;
} return { movies: rows.length, shows: shows.length, minutes, knownRuntime, genres, decades, countries }; }
async function agenda(s) { const date = new Date().toISOString().slice(0, 10); const jobs = await Promise.allSettled(['movies', 'shows'].map(async (kind) => { const { data } = await get(s, `/calendars/my/${kind}/${date}/30`, { privateData: true, allowEmptyList: true }); if (!Array.isArray(data))
    throw fail('Calendario inválido.', 502); return data.map(x => ({ title: x.movie?.title || x.show?.title, date: x.released || x.first_aired, episode: x.episode ? `T${x.episode.season} E${x.episode.number}` : '', type: kind === 'movies' ? 'movie' : 'show', tmdb: x.movie?.ids?.tmdb || x.show?.ids?.tmdb, year: x.movie?.year || x.show?.year, poster: undefined })).filter(x => x.title && x.date); })); if (jobs.every(x => x.status === 'rejected'))
    throw jobs[0].reason; return { items: jobs.flatMap(x => x.status === 'fulfilled' ? x.value : []).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 200), partial: jobs.some(x => x.status === 'rejected') }; }
async function matchAction(s, req) { const b = await body(req), room = rooms.get(String(b.code || '')); if (!s.token || !room || room.expires <= Date.now() || room.members.length !== 2 || room.members.some(m => !m.session.token) || !room.members.some(m => m.session === s))
    throw fail('Necesitás una sala activa con dos cuentas.', 409); if (b.action === 'start') {
    if (!room.match) {
        if (room.matchLoading)
            throw fail('La votación se está preparando. Reintentá.', 409);
        room.matchLoading = true;
        try {
            const d = await sampleCatalogue(new URL('http://local/?type=all'));
            const seen = new Set(room.members.flatMap(m => [...m.seen]));
            const deck = [...new Map(d.items.filter(x => x.tmdb && !seen.has(x.type + ':tmdb-' + x.tmdb)).map(x => [x.type + ':' + x.tmdb, x])).values()].slice(0, 8);
            if (!deck.length)
                throw fail('No hay coincidencias para votar.', 404);
            if (rooms.get(b.code) !== room || room.expires <= Date.now())
                throw fail('La sala cambió.', 409);
            room.match = { deck, votes: new Map() };
        }
        finally {
            room.matchLoading = false;
        }
    }
}
else if (!room.match)
    throw fail('Abrí una votación primero.', 409); const match = room.match; const key = x => x.type + ':' + x.tmdb; if (b.action === 'vote') {
    if (!Array.isArray(b.likes) || b.likes.some(k => !match.deck.some(x => key(x) === k)))
        throw fail('Votos inválidos.');
    match.votes.set(s, new Set(b.likes));
}
else if (!['start', 'status', 'draw'].includes(b.action))
    throw fail('Acción inválida.'); const ready = match.votes.size === 2; const common = ready ? match.deck.filter(x => [...match.votes.values()].every(v => v.has(key(x)))) : []; if (b.action === 'draw' && !common.length)
    throw fail('Todavía no hay coincidencias.', 409); return { deck: match.deck, own: [...(match.votes.get(s) || [])], submitted: match.votes.has(s), ready, count: ready ? common.length : null, item: b.action === 'draw' ? common[Math.floor(Math.random() * common.length)] : null }; }
const root = fileURLToPath(new URL('./public/', import.meta.url));
const server = http.createServer(async (req, res) => {
    try {
        if (req.url === '/healthz') {
            res.writeHead(200);
            return res.end('ok');
        }
        if (!hostAllowed.has(req.headers.host))
            throw fail('Host no permitido.', 403);
        if (!familyAllowed(req)) {
            res.writeHead(401, { 'WWW-Authenticate': 'Basic realm="Random Media", charset="UTF-8"', 'Cache-Control': 'no-store' });
            return res.end('Acceso familiar requerido.');
        }
        const u = new URL(req.url, origin), p = u.pathname;
        if (req.method === 'POST' && !originAllowed.has(req.headers.origin))
            throw fail('Origen no permitido.', 403);
        const s = await session(req, res);
        res.setHeader('X-Content-Type-Options', 'nosniff');
        res.setHeader('Referrer-Policy', 'no-referrer');
        if (p === '/auth/start') {
            if (!client)
                throw fail('Falta TRAKT_CLIENT_ID.', 503);
            if (s.pending && Date.now() - s.pending.at < 3000)
                throw fail('Esperá unos segundos antes de volver a conectar.', 429);
            const verifier = random(), state = random();
            s.pending = { verifier, state, at: Date.now() };
            const q = new URLSearchParams({ response_type: 'code', client_id: client, redirect_uri: redirect, state, code_challenge: createHash('sha256').update(verifier).digest('base64url'), code_challenge_method: 'S256' });
            res.writeHead(302, { Location: auth + '/oauth/authorize?' + q });
            return res.end();
        }
        if (p === '/auth/callback') {
            removeRoomMember(s);
            const v = s.pending;
            delete s.pending;
            try {
                if (!v || Date.now() - v.at > 600000 || u.searchParams.get('state') !== v.state || !u.searchParams.get('code'))
                    throw fail('Autorización cancelada o inválida.');
                await revokeSession(s);
                s.token = await token({ grant_type: 'authorization_code', code: u.searchParams.get('code'), redirect_uri: redirect, code_verifier: v.verifier });
                s.cache.clear();
                for (const [oldId, v] of sessions)
                    if (v === s) {
                        sessions.delete(oldId);
                        break;
                    }
                const newId = random();
                s.id = newId;
                delete s.persistentUntil;
                await persistSession(s, true);
                sessions.set(newId, s);
                res.setHeader('Set-Cookie', sessionCookie(newId, persistentSessions));
                res.writeHead(302, { Location: '/?connected=1' });
            }
            catch (e) {
                res.writeHead(302, { Location: '/?authError=' + enc(e.message) });
            }
            return res.end();
        }
        if (p === '/api/recommendations') {
            if (!s.token)
                throw fail('Conectá Trakt para obtener recomendaciones.', 401);
            const out = await Promise.allSettled(['movies', 'shows'].map(async (type) => { const { data } = await get(s, `/recommendations/${type}?limit=100&extended=full`, { privateData: true, allowEmptyList: true }); return items(data.map(x => x.movie || x.show ? x : { [type === 'movies' ? 'movie' : 'show']: x })); }));
            if (out.every(x => x.status === 'rejected'))
                throw out[0].reason;
            return json(res, { items: out.flatMap(x => x.status === 'fulfilled' ? x.value : []), warning: out.some(x => x.status === 'rejected') ? 'Recomendaciones parciales.' : '' });
        }
        if (p === '/api/watchlist-add' && req.method === 'POST') {
            const t = await access(s);
            if (!t)
                throw fail('Conectá Trakt.', 401);
            const b = await body(req);
            if (!['movie', 'show'].includes(b.type) || !['trakt', 'tmdb'].includes(b.kind) || !/^\d{1,10}$/.test(String(b.id)))
                throw fail('Título inválido.');
            const r = await fetch(api + '/sync/watchlist', { method: 'POST', headers: { 'Content-Type': 'application/json', 'trakt-api-version': '2', 'trakt-api-key': client, 'User-Agent': traktUserAgent, Authorization: 'Bearer ' + t }, body: JSON.stringify({ [b.type === 'movie' ? 'movies' : 'shows']: [{ ids: { [b.kind]: Number(b.id) } }] }), signal: AbortSignal.timeout(15000) });
            if (!r.ok)
                throw fail(r.status === 420 ? 'Alcanzaste el límite de tu watchlist.' : 'Trakt devolvió ' + r.status, r.status);
            const d = await readJSON(r, 'Trakt', '/sync/watchlist');
            const n = b.type === 'movie' ? 'movies' : 'shows';
            if (!(d.added?.[n] || d.existing?.[n]))
                throw fail('Trakt no confirmó que se guardó el título.', 502);
            s.cache.clear();
            return json(res, { ok: true, existing: !!d.existing?.[n] });
        }
        if (p === '/api/room' && req.method === 'POST')
            return json(res, await roomAction(s, req));
        if (p === '/api/preferences') {
            try {
                return json(res, await cloudPreferences(s, req));
            }
            catch (e) {
                if (e.status)
                    throw e;
                throw fail('No se pudo conectar a PostgreSQL. Revisá la configuración.', 503);
            }
        }
        if (p === '/api/club' && req.method === 'POST') {
            try {
                const user = await accountIdentity(s);
                return json(res, await clubAction(await database(), user, await body(req), id => tmdbDetail('movie', id)));
            }
            catch (e) {
                if (e.status)
                    throw e;
                throw fail('No se pudo consultar el club en PostgreSQL.', 503);
            }
        }
        if (p === '/api/annual' && req.method === 'GET') {
            const year = Number(u.searchParams.get('year'));
            if (!Number.isInteger(year) || year < 1900 || year > new Date().getUTCFullYear())
                throw fail('Año inválido.');
            const q = new URLSearchParams({ extended: 'full', start_at: year + '-01-01T00:00:00Z', end_at: (year + 1) + '-01-01T00:00:00Z' });
            const rows = await pages(s, '/sync/history/movies?' + q, { privateData: true, allowEmptyList: true });
            return json(res, annualSummary(rows, year));
        }
        if (p === '/api/insights')
            return json(res, await insights(s));
        if (p === '/api/agenda')
            return json(res, await agenda(s));
        if (p === '/api/match' && req.method === 'POST')
            return json(res, await matchAction(s, req));
        if (p === '/api/status')
            return json(res, { configured: !!client, tmdbConfigured: !!tmdbToken, connected: !!s.token, databaseConfigured: !!process.env.DATABASE_URL, persistentSessions, version: '1.5.3' });
        if (p === '/api/logout' && req.method === 'POST') {
            await revokeSession(s);
            removeRoomMember(s);
            delete s.token;
            delete s.pending;
            delete s.persistentUntil;
            s.cache.clear();
            sessions.delete(s.id);
            res.setHeader('Set-Cookie', sessionCookie('') + '; Max-Age=0');
            return json(res, { ok: true });
        }
        if (p === '/api/profile') {
            const u = await accountIdentity(s);
            return json(res, { username: u.username, name: u.name || u.username });
        }
        if (p === '/api/sync-part')
            return json(res, await syncPart(s, u));
        if (p === '/api/sample')
            return json(res, await sampleCatalogue(u));
        if (p === '/api/agenda-art' && req.method === 'POST')
            return json(res, await agendaArt(req));
        if (p === '/api/cinema' && req.method === 'GET')
            return json(res, await cinemaCatalogue(u));
        if (p === '/api/seasonal')
            return json(res, await seasonalCatalogue(u));
        if (p === '/api/national')
            return json(res, await nationalCatalogue(u));
        if (p === '/api/discover-sagas' && req.method === 'POST')
            return json(res, await discoverSagas(req));
        if (p === '/api/provider-matches' && req.method === 'POST')
            return json(res, await providerMatches(s, req));
        if (p === '/api/providers')
            return json(res, await providerDirectory());
        if (p === '/api/featured-art') {
            const curated = groups.filter(g => g.kind === 'saga' && g.items?.length);
            const rows = await Promise.allSettled(curated.map(async (g) => { const first = g.items[0], d = await tmdb('/' + (first.type === 'movie' ? 'movie' : 'tv') + '/' + first.tmdb, { language: 'es-AR' }); return { id: g.id, image: tmdbImage(d.backdrop_path || d.poster_path, 'w780') }; }));
            return json(res, { items: rows.flatMap(r => r.status === 'fulfilled' && r.value.image ? [r.value] : []) });
        }
        if (p === '/api/browse-groups')
            return json(res, await browseGroups(u));
        if (p === '/api/catalog') {
            if (u.searchParams.has('refresh'))
                s.cache.clear();
            const [watch, lists, movies, shows] = await Promise.all([pages(s, '/sync/watchlist?extended=full', { privateData: true }), pages(s, '/users/me/lists/personal', { privateData: true, allowEmptyList: true }).catch(e => e.status === 404 ? pages(s, '/users/me/lists', { privateData: true, allowEmptyList: true }) : Promise.reject(e)), pages(s, '/sync/watched/movies?extended=full', { privateData: true }), pages(s, '/sync/watched/shows?extended=progress', { privateData: true })]);
            let liked = [];
            let warning = (movies.some(x => !x.movie?.ids?.tmdb) || shows.some(x => !x.show?.ids?.tmdb)) ? 'Algunos títulos de tu historial no tienen ID TMDB; en colecciones TMDB podrían aparecer como no vistos.' : '';
            try {
                liked = await pages(s, '/users/likes/lists', { privateData: true, allowEmptyList: true });
            }
            catch (e) {
                warning += (warning ? ' · ' : '') + 'No se pudieron cargar las listas guardadas con Me gusta: ' + e.message;
            }
            const toList = (l, own) => ({ id: String(l.ids?.trakt), name: l.name, count: l.item_count, kind: own ? 'own' : 'liked' });
            const own = lists.map(x => toList(x.list || x, true));
            const saved = liked.map(x => toList(x.list || x, false)).filter(x => x.id !== 'undefined' && !own.some(y => y.id === x.id));
            return json(res, { watchlist: items(watch), lists: [...own, ...saved].filter(x => x.id !== 'undefined'), resume: resumeItems(shows), watched: [...movies.map(x => 'movie:' + x.movie?.ids?.trakt), ...shows.map(x => 'show:' + x.show?.ids?.trakt), ...movies.filter(x => x.movie?.ids?.tmdb).map(x => 'movie:tmdb-' + x.movie.ids.tmdb), ...shows.filter(x => x.show?.ids?.tmdb).map(x => 'show:tmdb-' + x.show.ids.tmdb)], warning });
        }
        if (p === '/api/list') {
            const id = u.searchParams.get('id');
            const kind = u.searchParams.get('kind');
            if (!/^\d+$/.test(id || ''))
                throw fail('ID inválido.');
            const path = kind === 'own' ? `/users/me/lists/${id}/items` : `/lists/${id}/items`;
            return json(res, { items: items(await pages(s, path + '?extended=full')) });
        }
        if (p === '/api/import' && req.method === 'POST') {
            const { url } = await body(req), l = listPath(url);
            const rows = await pages(s, l.path + (l.watch ? '' : '/items') + '?extended=full');
            return json(res, { id: l.path, name: l.name, items: items(rows) });
        }
        if (p === '/api/featured')
            return json(res, await featuredShelves());
        if (p === '/api/tmdb-detail') {
            const type = u.searchParams.get('type'), id = u.searchParams.get('id');
            if (!['movie', 'show'].includes(type) || !/^\d+$/.test(id || ''))
                throw fail('Título inválido.');
            return json(res, await tmdbDetail(type, id));
        }
        if (p === '/api/title-search' && req.method === 'GET')
            return json(res, await searchTitles(u));
        if (p === '/api/group-search')
            return json(res, await groupSearch(u));
        if (p === '/api/group')
            return json(res, await groupData(s, u));
        if (p === '/api/discover') {
            const kind = u.searchParams.get('kind');
            if (catalogueKinds.has(kind))
                return json(res, await discoverCatalogue(kind, u.searchParams.get('year') || ''));
            if (kind === 'year') {
                const year = new Date().getFullYear();
                if (tmdbToken) {
                    const d = await discoverCatalogue('popular', String(year));
                    return json(res, { items: d.items.filter(x => x.type === 'movie'), warning: 'Hasta 100 películas populares del año actual según TMDB.' });
                }
                const rows = [];
                for (let page = 1; page <= 5; page++) {
                    const { data, headers } = await get(s, `/movies/popular?years=${year}&extended=full&page=${page}&limit=100`);
                    rows.push(...data);
                    if (data.length < 100 || Number(headers.get('x-pagination-page-count')) === page)
                        break;
                }
                return json(res, { items: rows.map(r => normalize(r.movie ? r : { type: 'movie', movie: r })).filter(x => x && x.year === year && x.released && x.released <= new Date().toISOString().slice(0, 10)) });
            }
            if (Object.hasOwn(awards, kind))
                return json(res, tmdbToken ? await tmdbAwards(kind) : await awardItems(s, kind));
            throw fail('Sección inválida.');
        }
        if (p === '/api/progress') {
            const id = u.searchParams.get('id');
            if (!/^\d+$/.test(id || ''))
                throw fail('ID inválido.');
            const { data } = await get(s, `/shows/${id}/progress/watched?hidden=false&specials=false&count_specials=false`, { privateData: true });
            return json(res, { aired: data.aired, completed: data.completed, next: data.next_episode || null });
        }
        if (p === '/api/detail') {
            const type = u.searchParams.get('type'), id = u.searchParams.get('id');
            if (!['movie', 'show'].includes(type) || !/^\d+$/.test(id || ''))
                throw fail('Título inválido.');
            const { data: m } = await get(s, `/${type === 'movie' ? 'movies' : 'shows'}/${id}?extended=full`);
            const item = normalize({ type, [type]: m });
            if (tmdbToken && item?.tmdb) {
                try {
                    const d = await tmdbDetail(type, item.tmdb);
                    item.poster = d.poster || item.poster;
                    item.fanart = d.fanart || item.fanart;
                    item.countries = d.countries;
                    item.runtime = d.runtime || item.runtime;
                    item.services = d.services;
                    item.availabilityKnown = d.availabilityKnown;
                    item.trailer = d.trailer;
                    item.contentWarnings = d.contentWarnings;
                    item.originalTitle = d.originalTitle;
                }
                catch { }
            }
            return json(res, item);
        }
        if (p.startsWith('/api/image/')) {
            const item = images.get(p.split('/').pop());
            if (!item)
                throw fail('Imagen no disponible.', 404);
            if (!item.bytes) {
                const r = await fetch(item.url, { redirect: 'error', signal: AbortSignal.timeout(15000) });
                if (!r.ok || !r.headers.get('content-type')?.startsWith('image/'))
                    throw fail('Imagen no disponible.', 404);
                const len = Number(r.headers.get('content-length'));
                if (len > 5e6)
                    throw fail('Imagen demasiado grande.', 413);
                item.bytes = Buffer.from(await r.arrayBuffer());
                if (item.bytes.length > 5e6) {
                    delete item.bytes;
                    throw fail('Imagen demasiado grande.', 413);
                }
                item.type = r.headers.get('content-type');
                const cached = [...images.values()].filter(v => v.bytes);
                if (cached.length > 100) {
                    delete cached[0].bytes;
                }
            }
            res.writeHead(200, { 'Content-Type': item.type, 'Cache-Control': 'private, max-age=86400' });
            return res.end(item.bytes);
        }
        const files = { '/': 'index.html', '/style.css': 'style.css', '/editorial.css': 'editorial.css', '/sections.css': 'sections.css', '/icon.svg': 'icon.svg', '/app.js': 'app.js', '/logic.js': 'logic.js', '/groups.js': 'groups.js', '/presentation.js': 'presentation.js', '/seasonal.js': 'seasonal.js', '/cinema.js': 'cinema.js', '/manifest.webmanifest': 'manifest.webmanifest', '/sw.js': 'sw.js', '/icon-192.png': 'icon-192.png', '/icon-512.png': 'icon-512.png' };
        if (files[p]) {
            res.writeHead(200, { 'Content-Type': p.endsWith('.svg') ? 'image/svg+xml' : p.endsWith('.png') ? 'image/png' : p.endsWith('.webmanifest') ? 'application/manifest+json' : p.endsWith('.js') ? 'text/javascript' : p.endsWith('.css') ? 'text/css' : 'text/html; charset=utf-8', 'Cache-Control': 'no-cache', 'Content-Security-Policy': "default-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; script-src 'self'; img-src 'self' data: https://image.tmdb.org https://flagcdn.com; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'" });
            return res.end(await readFile(root + files[p]));
        }
        throw fail('No encontrado.', 404);
    }
    catch (e) {
        console.warn('[shuffle-api]', JSON.stringify({ path: req.url?.split('?')[0], status: e.status || 502, message: String(e.message || 'error').slice(0, 180) }));
        if (!res.headersSent)
            json(res, { error: e.message || 'Error inesperado.' }, e.status || 502);
        else
            res.end();
    }
});
server.listen(port, secure ? '0.0.0.0' : '127.0.0.1', () => console.log(`Shuffle: ${origin} | ${client ? 'API configurada' : 'modo demo; falta TRAKT_CLIENT_ID'}`));
