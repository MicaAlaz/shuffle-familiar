import { fail } from '../../shared/errors.mjs';
import { readJSON } from '../http/read-json.mjs';
export function createTraktClient({client,api,auth,traktUserAgent,persistSession,fetch = globalThis.fetch}) {
async function token(payload) {
    const r = await fetch(auth + '/oauth/token', {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'User-Agent': traktUserAgent },
        body: JSON.stringify({ ...payload, client_id: client }), signal: AbortSignal.timeout(20000), redirect: 'error'
    });
    if (!r.ok) {
        const contentType = r.headers.get('content-type') || '';
        const body = await r.text();
        let data;
        try {
            data = JSON.parse(body);
        }
        catch { }
        const knownErrors = new Set(['invalid_request', 'invalid_client', 'invalid_grant', 'unauthorized_client', 'unsupported_grant_type', 'invalid_scope', 'access_denied', 'server_error', 'temporarily_unavailable']);
        const oauthError = knownErrors.has(data?.error) ? data.error : undefined;
        const safeHeader = (name) => { const value = r.headers.get(name) || ''; return /^[a-zA-Z0-9_.:;=+ /-]{1,160}$/.test(value) ? value : undefined; };
        console.warn('[trakt-oauth]', JSON.stringify({ endpoint: '/oauth/token', grant: payload.grant_type, status: r.status, contentType: safeHeader('content-type'), ray: safeHeader('cf-ray'), mitigated: safeHeader('cf-mitigated'), requestId: safeHeader('x-request-id'), retryAfter: safeHeader('retry-after'), oauthError, html: contentType.includes('text/html'), cloudflarePage: /cloudflare|error 1015/i.test(body) }));
        const detail = oauthError ? ' (' + oauthError + ')' : '';
        throw fail(oauthError === 'invalid_grant' ? 'Trakt no pudo validar la autorización. Iniciá una conexión nueva; si vuelve a ocurrir, avisá al soporte de Matiné (invalid_grant).' : `Trakt no pudo completar la conexión (HTTP ${r.status})${detail}.`, 401);
    }
    const t = await r.json();
    if (!t.access_token)
        throw fail('Trakt no devolvió un token válido.', 502);
    return { ...t, expiresAt: Date.now() + Number(t.expires_in || 3600) * 1000 };
}
async function access(s) { if (!s.token)
    return null; if (s.token.expiresAt < Date.now() + 60000) {
    if (!s.refresh) {
        const original = s.token;
        s.refresh = token({ grant_type: 'refresh_token', refresh_token: original.refresh_token }).then(async (t) => { if (s.token === original) {
            s.token = t;
            await persistSession(s);
        } }).finally(() => delete s.refresh);
    }
    await s.refresh;
} return s.token?.access_token || null; }
async function get(s, path, { privateData = false, allowEmptyList = false } = {}) { if (!client)
    throw fail('Configurá TRAKT_CLIENT_ID antes de conectar o importar.', 503); const t = await access(s); if (privateData && !t)
    throw fail('Conectá tu cuenta de Trakt.', 401); const r = await fetch(api + path, { headers: { 'Content-Type': 'application/json', 'trakt-api-version': '2', 'trakt-api-key': client, 'User-Agent': traktUserAgent, ...(t ? { Authorization: `Bearer ${t}` } : {}) }, signal: AbortSignal.timeout(25000) }); if (!r.ok) {
    if (r.status === 429)
        throw fail('Trakt alcanzó su límite de consultas. Intentá más tarde.', 429);
    throw fail(`Trakt devolvió ${r.status}. ${r.status === 404 ? 'La lista no existe o no está disponible.' : r.status === 403 ? 'Revisá los permisos de tu app y de la lista.' : ''}`, r.status);
} if (r.status === 204 && allowEmptyList)
    return { data: [], headers: r.headers, noContent: true }; return { data: await readJSON(r, 'Trakt', path.split('?')[0]), headers: r.headers }; }
async function pages(s, path, opts = {}) { const key = path; const cached = s.cache.get(key); if (cached && Date.now() - cached.at < 120000)
    return cached.data; let all = []; for (let page = 1; page <= 1000; page++) {
    const { data, headers, noContent } = await get(s, `${path}${path.includes('?') ? '&' : '?'}page=${page}&limit=100`, opts);
    if (!Array.isArray(data))
        throw fail('Respuesta inesperada de Trakt.', 502);
    all.push(...data);
    const count = Number(headers.get('x-pagination-page-count'));
    if (noContent || (count > 0 ? page >= count : data.length < 100)) {
        s.cache.set(key, { data: all, at: Date.now() });
        return all;
    }
} throw fail('La lista supera el límite de paginación de esta versión.', 422); }
return {token,access,get,pages};
}
