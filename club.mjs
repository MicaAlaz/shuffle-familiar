import { randomBytes, createHash } from 'node:crypto';
export const weekKey = (date = new Date()) => { const d = new Date(date); d.setUTCHours(0, 0, 0, 0); d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7); return d.toISOString().slice(0, 10); };
const hash = x => createHash('sha256').update(x).digest('hex');
const bad = (m, status = 400) => Object.assign(new Error(m), { status });
export function publicClub(g, account) { const member = g.members.find(m => m.id === account); if (!member)
    throw bad('No pertenecés a este grupo.', 403); return { id: g.id, name: g.name, owner: g.owner === account, memberCount: g.members.length, members: g.members.map(m => m.name), week: g.week, choices: g.choices.map(c => ({ id: c.id, title: c.title, year: c.year, votes: Object.values(g.votes).filter(v => v === c.id).length, ratingCount: Object.keys(g.ratings[c.id] || {}).length, average: Object.keys(g.ratings[c.id] || {}).length ? Object.values(g.ratings[c.id]).reduce((a, b) => a + b, 0) / Object.keys(g.ratings[c.id]).length : null })), myVote: g.votes[account] || null, selected: g.selected || null, archive: (g.archive || []).slice(-12) }; }
function rollover(g, week) { if (g.week === week)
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
export async function clubAction(db, user, b, lookup) { const account = 'u:' + String(user.ids?.uuid || user.ids?.trakt || user.username.toLowerCase()), name = String(user.username).slice(0, 80); await db.query('CREATE TABLE IF NOT EXISTS random_media_clubs (id TEXT PRIMARY KEY, invite_hash TEXT UNIQUE NOT NULL, data JSONB NOT NULL)'); if (b.action === 'list') {
    const r = await db.query('SELECT data FROM random_media_clubs WHERE data->\'members\' @> $1::jsonb LIMIT 30', [JSON.stringify([{ id: account }])]);
    return { groups: r.rows.map(r => publicClub(r.data, account)) };
} if (b.action === 'create') {
    const title = String(b.name || '').trim();
    if (!title || title.length > 60)
        throw bad('Usá un nombre de hasta 60 caracteres.');
    const n = await db.query("SELECT count(*)::int AS n FROM random_media_clubs WHERE data->>'owner'=$1", [account]);
    if (n.rows[0].n >= 10)
        throw bad('Máximo 10 grupos propios.');
    const id = randomBytes(12).toString('hex'), code = randomBytes(16).toString('hex'), g = { id, name: title, owner: account, members: [{ id: account, name }], week: weekKey(), choices: [], votes: {}, ratings: {} };
    await db.query('INSERT INTO random_media_clubs VALUES($1,$2,$3)', [id, hash(code), JSON.stringify(g)]);
    return { group: publicClub(g, account), code };
} if (!['join', 'view', 'propose', 'vote', 'rate', 'choose', 'leave', 'delete', 'invite'].includes(b.action))
    throw bad('Acción inválida.'); const join = b.action === 'join'; if (join ? !/^[a-f0-9]{32}$/i.test(b.code || '') : !/^[a-f0-9]{24}$/.test(b.id || ''))
    throw bad('Código o grupo inválido.'); let media; if (b.action === 'propose') {
    if (!Number.isSafeInteger(b.mediaId) || b.mediaId <= 0)
        throw bad('Película inválida.');
    const d = await lookup(b.mediaId);
    media = { id: b.mediaId, title: String(d.title || '').slice(0, 200), year: Number(d.year) || null };
    if (!media.title)
        throw bad('Película no disponible.');
} const c = await db.connect(); try {
    await c.query('BEGIN');
    const r = await c.query('SELECT id,data FROM random_media_clubs WHERE ' + (join ? 'invite_hash' : 'id') + '=$1 FOR UPDATE', [join ? hash(b.code.toLowerCase()) : b.id]);
    if (!r.rowCount)
        throw bad('Grupo no encontrado.', 404);
    const g = r.rows[0].data;
    let code;
    if (join) {
        if (!g.members.some(m => m.id === account)) {
            if (g.members.length >= 12)
                throw bad('El grupo está completo.');
            g.members.push({ id: account, name });
        }
    }
    else {
        if (!g.members.some(m => m.id === account))
            throw bad('No pertenecés a este grupo.', 403);
        if (b.action === 'delete') {
            if (g.owner !== account)
                throw bad('Solo el creador puede eliminarlo.', 403);
            await c.query('DELETE FROM random_media_clubs WHERE id=$1', [g.id]);
            await c.query('COMMIT');
            return { ok: true };
        }
        if (b.action === 'invite') {
            if (g.owner !== account)
                throw bad('Solo el creador puede generar invitaciones.', 403);
            code = randomBytes(16).toString('hex');
            await c.query('UPDATE random_media_clubs SET invite_hash=$2 WHERE id=$1', [g.id, hash(code)]);
        }
        else if (b.action !== 'view')
            mutateClub(g, account, b, media);
    }
    rollover(g, weekKey());
    await c.query('UPDATE random_media_clubs SET data=$2 WHERE id=$1', [g.id, JSON.stringify(g)]);
    await c.query('COMMIT');
    return b.action === 'leave' ? { ok: true } : { group: publicClub(g, account), ...(code ? { code } : {}) };
}
catch (e) {
    await c.query('ROLLBACK').catch(() => { });
    throw e;
}
finally {
    c.release();
} }
