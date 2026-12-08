import { randomBytes, createHash } from 'node:crypto';
import { weekKey, publicClub, mutateClub, bad } from '../domain/club.mjs';
const hash = x => createHash('sha256').update(x).digest('hex');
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
