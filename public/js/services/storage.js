function store(key, value) { try {
    localStorage.setItem(key, JSON.stringify(value));
}
catch { } }
function readStore(key, fallback) { try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
}
catch {
    return fallback;
} }
