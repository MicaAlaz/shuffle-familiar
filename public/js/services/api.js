async function api(path, opts = {}) { const r = await fetch(path, { ...opts, cache: 'no-store', headers: { 'Content-Type': 'application/json', ...opts.headers } }); let d; try {
    const raw = await r.text();
    if (!raw.trim())
        throw Error('empty');
    d = JSON.parse(raw);
}
catch {
    throw Error(`El servidor devolvió una respuesta vacía o incompleta (HTTP ${r.status}).`);
} if (!r.ok)
    throw Error(d.error || `Error ${r.status}`); return d; }
