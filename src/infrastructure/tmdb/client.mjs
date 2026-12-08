import { fail } from '../../shared/errors.mjs';
import { readJSON } from '../http/read-json.mjs';
const tmdbToken = process.env.TMDB_READ_TOKEN || '';
const tmdbCache = new Map();
const tmdbPending = new Map();
let tmdbActive = 0;
const tmdbQueue = [];
export async function withTmdbSlot(task) { if (tmdbActive >= 8) {
    if (tmdbQueue.length >= 80)
        throw fail('Matiné está recibiendo muchas consultas. Volvé a intentar en unos segundos.', 503);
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
export async function tmdb(path, params = {}) {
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
