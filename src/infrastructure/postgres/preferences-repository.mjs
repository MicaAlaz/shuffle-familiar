export function createPreferencesRepository(database) {
    return {
        async read(account) {
            const db = await database();
            const r = await db.query('SELECT data,revision FROM shuffle_preferences WHERE account=$1', [account]);
            return r.rows[0] || {data:null, revision:0};
        },
        async write(account, data, revision) {
            const db = await database();
            const r = revision === 0 ? await db.query('INSERT INTO shuffle_preferences(account,data) VALUES($1,$2) ON CONFLICT DO NOTHING RETURNING revision', [account, JSON.stringify(data)]) : await db.query('UPDATE shuffle_preferences SET data=$2,revision=revision+1,updated_at=now() WHERE account=$1 AND revision=$3 RETURNING revision', [account, JSON.stringify(data), revision]);
            return r.rowCount ? {revision:r.rows[0].revision} : null;
        }
    };
}
