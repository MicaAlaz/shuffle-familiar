(function (global) {
    const key = x => `${x.type}:${x.id}`;
    const identity = x => x.tmdb ? `${x.type}:tmdb-${x.tmdb}` : key(x);
    const hasSeen = (x, watched) => watched.has(key(x)) || watched.has(identity(x));
    function unique(sources) { const map = new Map(); for (const source of sources) {
        for (const item of source.items || []) {
            if (!['movie', 'show'].includes(item.type) || item.id == null)
                continue;
            const k = identity(item);
            if (map.has(k)) {
                map.get(k).sources.push(source.name);
            }
            else
                map.set(k, { ...item, sources: [source.name] });
        }
    } return [...map.values()]; }
    function candidates(items, filters, watched, excluded) { return items.filter(x => (filters.type === 'all' || x.type === filters.type) && (!filters.unseen || !hasSeen(x, watched)) && (!filters.genre || x.genres?.includes(filters.genre)) && (!filters.runtime || (x.type === 'movie' && (Number(x.runtime) > 0 ? x.runtime <= filters.runtime : filters.runtimePending || Number(x.runtimeCap) > 0 && x.runtimeCap <= filters.runtime))) && (!filters.complete || (x.poster && x.overview?.trim())) && (!filters.rating || Number(x.rating) >= filters.rating) && !excluded.has(key(x))); }
    // A filter is only confirmed when its metadata is known.
    function verifiedMetadata(x, { runtime = 0, countries = [] } = {}) { return (!runtime || (x.type === 'movie' && Number(x.runtime) > 0 && Number(x.runtime) <= runtime)) && (!countries.length || (Array.isArray(x.countries) && x.countries.length > 0 && !x.countries.some(c => countries.includes(c)))); }
    function resumeCandidates(items, days, now = Date.now()) { return items.filter(x => { const r = x.resume, last = Date.parse(r?.lastWatched); return x.type === 'show' && r && r.watched > 0 && r.aired > r.watched && Number.isFinite(last) && now - last >= days * 86400000; }); }
    function nextUnseen(items, watched) { return items.find(x => !hasSeen(x, watched)) || null; }
    function pick(items, random = Math.random) { return items.length ? items[Math.floor(random() * items.length)] : null; }
    // Collection draws are independent from the home filters and deduplicate cross-provider IDs.
    function collectionCandidates(items, { unseen = false, historyReady = false } = {}, watched = new Set()) {
        if (unseen && !historyReady)
            return [];
        return unique([{ name: 'collection', items }]).filter(x => !unseen || !hasSeen(x, watched));
    }
    function collectionPick(items, previous, random = Math.random) {
        const available = previous ? items.filter(x => identity(x) !== identity(previous)) : items;
        return pick(available, random);
    }
    function sequentialNext(items, current, eligible) {
        const allowed = new Set(eligible.map(identity));
        const start = current ? items.findIndex(x => identity(x) === identity(current)) + 1 : 0;
        return items.slice(start).find(x => allowed.has(identity(x))) || null;
    }
    function sagaProgress(items, watched, verified) { const rows = unique([{ name: 'saga', items }]); const seen = verified ? rows.filter(x => hasSeen(x, watched)).length : null; return { total: rows.length, seen, pending: verified ? rows.length - seen : null, state: !verified ? 'unknown' : seen === 0 ? 'new' : seen === rows.length ? 'complete' : 'continue', next: verified ? nextUnseen(rows, watched) : null }; }
    function sagaCandidates(groups, mode, watched, verified) { if (!verified && mode !== 'any')
        return []; return groups.map(g => ({ ...g, progress: sagaProgress(g.items, watched, verified) })).filter(g => g.progress.total >= 2 && g.progress.state !== 'complete' && (mode === 'any' || g.progress.state === mode)); }
    function mergeSagaPool(existing, incoming, max = 300) { const map = new Map(existing.map(g => [String(g.id), g])); for (const g of incoming || [])
        if (g?.id && Array.isArray(g.items) && g.items.length >= 2)
            map.set(String(g.id), g); return [...map.values()].slice(-max); }
    function pushPrevious(stack, item, max = 20) { return [...stack, item].slice(-max); }
    function nationalPreferences(p, codes) { return { country: codes.includes(p.nationalCountry) ? p.nationalCountry : 'AR', goal: Number.isInteger(p.nationalGoal) && p.nationalGoal >= 1 && p.nationalGoal <= 10000 ? p.nationalGoal : 50 }; }
    function warningEligible(x, f) { const w = x.contentWarnings; if (f.avoidUnknown && (!w || w.status === 'unknown'))
        return false; return !(w?.labels || []).some(l => (f.warnings || []).includes(l)); }
    function nationalMilestone(count, step) { count = Math.max(0, Math.floor(Number(count) || 0)); step = Math.max(1, Math.floor(Number(step) || 50)); const completed = Math.floor(count / step); return { completed, next: (completed + 1) * step, progress: count - completed * step, step }; }
    // The two providers use different country definitions: this is an estimate, not a verified intersection.
    function nationalCatalogueProgress(seen, total) {
        const valid = n => Number.isSafeInteger(n) && n >= 0;
        if (!valid(seen) || !valid(total)) return { remaining: null, fraction: null };
        return { remaining: Math.max(0, total - seen), fraction: total === 0 ? null : Math.min(1, seen / total) };
    }
    global.ShuffleLogic = { sequentialNext, nationalCatalogueProgress, nationalMilestone, warningEligible, mergeSagaPool, pushPrevious, nationalPreferences, verifiedMetadata, sagaProgress, sagaCandidates, collectionCandidates, collectionPick, key, unique, candidates, resumeCandidates, nextUnseen, pick, hasSeen, identity };
})(typeof globalThis !== 'undefined' ? globalThis : this);
