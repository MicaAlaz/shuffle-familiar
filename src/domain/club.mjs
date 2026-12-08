export const weekKey = (date = new Date()) => { const d = new Date(date); d.setUTCHours(0, 0, 0, 0); d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7); return d.toISOString().slice(0, 10); };
export const bad = (m, status = 400) => Object.assign(new Error(m), { status });
export function publicClub(g, account) { const member = g.members.find(m => m.id === account); if (!member)
    throw bad('No pertenecés a este grupo.', 403); return { id: g.id, name: g.name, owner: g.owner === account, memberCount: g.members.length, members: g.members.map(m => m.name), week: g.week, choices: g.choices.map(c => ({ id: c.id, title: c.title, year: c.year, votes: Object.values(g.votes).filter(v => v === c.id).length, ratingCount: Object.keys(g.ratings[c.id] || {}).length, average: Object.keys(g.ratings[c.id] || {}).length ? Object.values(g.ratings[c.id]).reduce((a, b) => a + b, 0) / Object.keys(g.ratings[c.id]).length : null })), myVote: g.votes[account] || null, selected: g.selected || null, archive: (g.archive || []).slice(-12) }; }
export function rollover(g, week) { if (g.week === week)
    return; g.archive ??= []; if (g.choices.length)
    g.archive.push({ week: g.week, selected: g.choices.find(c => c.id === g.selected) || null }); g.archive = g.archive.slice(-12); g.week = week; g.choices = []; g.votes = {}; g.ratings = {}; g.selected = null; }
export function mutateClub(g, account, b, media, week = weekKey()) { if (!g.members.some(m => m.id === account))
    throw bad('No pertenecés a este grupo.', 403); rollover(g, week); if (b.action === 'propose') {
    if (g.choices.length >= 20)
        throw bad('Ya hay 20 propuestas para esta semana.');
    if (!media || !Number.isSafeInteger(media.id) || media.id <= 0)
        throw bad('Película inválida.');
    if (!g.choices.some(c => c.id === media.id))
        g.choices.push(media);
}
else if (b.action === 'vote') {
    if (g.selected)
        throw bad('La película de esta semana ya fue elegida.');
    if (!g.choices.some(c => c.id === b.mediaId))
        throw bad('Elegí una propuesta válida.');
    g.votes[account] = b.mediaId;
}
else if (b.action === 'choose') {
    if (g.owner !== account)
        throw bad('Solo el creador puede cerrar la votación.', 403);
    if (g.selected)
        throw bad('La película ya fue elegida.');
    const tally = g.choices.map(c => ({ id: c.id, n: Object.values(g.votes).filter(v => v === c.id).length }));
    const max = Math.max(0, ...tally.map(c => c.n));
    if (!max)
        throw bad('Necesitás al menos un voto.');
    const winners = tally.filter(c => c.n === max);
    g.selected = winners[randomBytes(4).readUInt32BE(0) % winners.length].id;
}
else if (b.action === 'rate') {
    if (!g.choices.some(c => c.id === b.mediaId) || !Number.isInteger(b.rating) || b.rating < 1 || b.rating > 10)
        throw bad('Puntuación inválida.');
    g.ratings[b.mediaId] ??= {};
    g.ratings[b.mediaId][account] = b.rating;
}
else if (b.action === 'leave') {
    if (g.owner === account)
        throw bad('El creador debe eliminar el grupo.');
    g.members = g.members.filter(m => m.id !== account);
    delete g.votes[account];
    for (const r of Object.values(g.ratings))
        delete r[account];
}
else
    throw bad('Acción inválida.'); return g; }
