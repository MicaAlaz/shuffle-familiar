// Persistence only; the application layer owns membership and voting rules.
export function createClubRepository(db) {
    return {
        async ensure() { await db.query('CREATE TABLE IF NOT EXISTS random_media_clubs (id TEXT PRIMARY KEY, invite_hash TEXT UNIQUE NOT NULL, data JSONB NOT NULL)'); },
        async list(account) { const r = await db.query("SELECT data FROM random_media_clubs WHERE data->'members' @> $1::jsonb LIMIT 30", [JSON.stringify([{id:account}])]); return r.rows.map(x=>x.data); },
        async countOwned(account) { const r = await db.query("SELECT count(*)::int AS n FROM random_media_clubs WHERE data->>'owner'=$1",[account]); return r.rows[0].n; },
        async create(g, inviteHash) { await db.query('INSERT INTO random_media_clubs VALUES($1,$2,$3)',[g.id,inviteHash,JSON.stringify(g)]); },
        async transaction(work) {
            const c = await db.connect();
            try {
                await c.query('BEGIN');
                const result = await work({
                    async lock(value, byInvite) { const r = await c.query('SELECT id,data FROM random_media_clubs WHERE '+(byInvite?'invite_hash':'id')+'=$1 FOR UPDATE',[value]); return r.rows[0]?.data || null; },
                    async remove(id) { await c.query('DELETE FROM random_media_clubs WHERE id=$1',[id]); },
                    async replaceInvite(id, hash) { await c.query('UPDATE random_media_clubs SET invite_hash=$2 WHERE id=$1',[id,hash]); },
                    async save(g) { await c.query('UPDATE random_media_clubs SET data=$2 WHERE id=$1',[g.id,JSON.stringify(g)]); }
                });
                await c.query('COMMIT'); return result;
            } catch(e) { await c.query('ROLLBACK').catch(()=>{}); throw e; }
            finally { c.release(); }
        }
    };
}
