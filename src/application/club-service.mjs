import { randomBytes, createHash } from 'node:crypto';
import { weekKey, publicClub, mutateClub, bad, rollover } from '../domain/club.mjs';
const hash = x => createHash('sha256').update(x).digest('hex');
export async function clubAction(repository, user, b, lookup) { const account = 'u:' + String(user.ids?.uuid || user.ids?.trakt || user.username.toLowerCase()), name = String(user.username).slice(0, 80); await repository.ensure(); if (b.action === 'list') {
    return { groups: (await repository.list(account)).map(g => publicClub(g, account)) };
} if (b.action === 'create') {
    const title = String(b.name || '').trim();
    if (!title || title.length > 60)
        throw bad('Usá un nombre de hasta 60 caracteres.');
    if (await repository.countOwned(account) >= 10)
        throw bad('Máximo 10 grupos propios.');
    const id = randomBytes(12).toString('hex'), code = randomBytes(16).toString('hex'), g = { id, name: title, owner: account, members: [{ id: account, name }], week: weekKey(), choices: [], votes: {}, ratings: {} };
    await repository.create(g, hash(code));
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
} return repository.transaction(async tx => {
    const g = await tx.lock(join ? hash(b.code.toLowerCase()) : b.id, join);
    if (!g) throw bad('Grupo no encontrado.', 404);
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
            await tx.remove(g.id);
            return { ok: true };
        }
        if (b.action === 'invite') {
            if (g.owner !== account)
                throw bad('Solo el creador puede generar invitaciones.', 403);
            code = randomBytes(16).toString('hex');
            await tx.replaceInvite(g.id, hash(code));
        }
        else if (b.action !== 'view')
            mutateClub(g, account, b, media);
    }
    rollover(g, weekKey());
    await tx.save(g);
    return b.action === 'leave' ? { ok: true } : { group: publicClub(g, account), ...(code ? { code } : {}) };
}); }
