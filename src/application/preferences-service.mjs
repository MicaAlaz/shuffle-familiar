import { fail } from '../shared/errors.mjs';
import { validatePreferences } from '../domain/preferences.mjs';
export function createPreferencesService({accountIdentity, repository, body, validThemes}) {
    return async function cloudPreferences(s, req) {
        const u = await accountIdentity(s);
        const account = String(u.ids?.uuid || u.ids?.trakt || u.username.toLowerCase());
        if (req.method === 'GET') return repository.read(account);
        if (req.method !== 'POST') throw fail('Método no permitido.', 405);
        const b = await body(req);
        const safe = validatePreferences(b, validThemes);
        const result = await repository.write(account, safe, b.revision);
        if (!result) throw fail('Otra sesión modificó las preferencias. Volvé a sincronizar antes de guardar.', 409);
        return result;
    };
}
