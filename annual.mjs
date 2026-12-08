export function annualSummary(rows, year) { const unique = new Map(), months = Array(12).fill(0), genres = {}, countries = {}, decades = {}; let plays = 0, minutes = 0, knownRuntime = 0; for (const r of rows) {
    const x = r.movie, d = new Date(r.watched_at);
    if (!x || d.getUTCFullYear() !== year)
        continue;
    const id = x.ids?.trakt ?? x.ids?.tmdb;
    if (id == null)
        continue;
    plays++;
    months[d.getUTCMonth()]++;
    if (x.runtime > 0) {
        minutes += x.runtime;
        knownRuntime++;
    }
    unique.set(String(id), x);
} for (const x of unique.values()) {
    for (const g of x.genres || [])
        genres[g] = (genres[g] || 0) + 1;
    if (x.country)
        countries[x.country.toUpperCase()] = (countries[x.country.toUpperCase()] || 0) + 1;
    if (x.year) {
        const d = Math.floor(x.year / 10) * 10;
        decades[d] = (decades[d] || 0) + 1;
    }
} return { year, movies: unique.size, plays, minutes, knownRuntime, months, genres, countries, decades }; }
