import { fail } from "../shared/errors.mjs";
function cleanMedia(rows, max) { return (Array.isArray(rows) ? rows : []).filter(x => x && ['movie', 'show'].includes(x.type) && (/^(?:tmdb-)?\d{1,10}$/.test(String(x.id)) || /^\d{1,10}$/.test(String(x.tmdb)))).slice(0, max).map(x => ({ type: x.type, id: String(x.id || 'tmdb-' + x.tmdb), tmdb: /^\d{1,10}$/.test(String(x.tmdb)) ? Number(x.tmdb) : null, title: String(x.title || '').slice(0, 160), year: Number(x.year) || null })); }

export function validatePreferences(b, validThemes) {
    if (!Number.isInteger(b.revision) || b.revision < 0 || !b.data || typeof b.data !== "object" || Array.isArray(b.data)) throw fail("Preferencias inválidas.");
    const d = b.data;
    return { musicService: ['spotify','tidal','youtube'].includes(d.musicService) ? d.musicService : 'spotify', avoidWarnings: Array.isArray(d.avoidWarnings) ? d.avoidWarnings.filter(x => typeof x === 'string' && x.length <= 100).slice(0, 14) : [], avoidUnknown: !!d.avoidUnknown, nationalCountry: /^[A-Z]{2}$/.test(d.nationalCountry || '') ? d.nationalCountry : 'AR', nationalGoal: Number.isInteger(d.nationalGoal) && d.nationalGoal >= 1 && d.nationalGoal <= 10000 ? d.nationalGoal : 50, subs: Array.isArray(d.subs) ? d.subs.filter(x => /^\d{1,10}$/.test(String(x))).slice(0, 20).map(String) : [], countries: Array.isArray(d.countries) ? d.countries.filter(x => /^[A-Z]{2}$/.test(x)).slice(0, 250) : [], theme: validThemes.has(d.theme) ? d.theme : 'tinto', complete: !!d.complete, only: !!d.only, blocked: cleanMedia(d.blocked, 200), history: cleanMedia(d.history, 50) };
}
