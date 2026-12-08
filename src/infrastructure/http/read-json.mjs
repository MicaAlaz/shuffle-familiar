import { fail } from '../../shared/errors.mjs';
export async function readJSON(r, service, path) { try {
    const raw = await r.text();
    if (!raw.trim())
        throw Error('empty');
    return JSON.parse(raw);
}
catch {
    console.warn('[upstream-json]', JSON.stringify({ service, path, status: r.status }));
    throw fail(`${service} devolvió una respuesta vacía o incompleta (${r.status}). Intentá de nuevo.`, 502);
} }
