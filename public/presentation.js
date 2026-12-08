/* Presentation helpers: no network, authentication, or application state. */
(function (global) {
    'use strict';
    const palettes = {
        AR: ['#75AADB', '#F7FCFF', '#F5D282'], BR: ['#16844A', '#F7DB51', '#3055A0'],
        JP: ['#BC3653', '#FFF5F2'], KR: ['#D84855', '#5C84D0', '#F3F3F5'],
        US: ['#C75365', '#748ED7', '#F9F5EF'], GB: ['#CE5265', '#7189C8', '#F5F5FA'],
        FR: ['#6889D4', '#F8F4EC', '#D65365'], IT: ['#5FBF96', '#F8F4EC', '#D85E6A'],
        ES: ['#E6B849', '#C94C50'], DE: ['#E5BE50', '#D65456', '#22252C'],
        IN: ['#EAA254', '#F8F4EA', '#48A973'], CN: ['#D64D51', '#F1D163'],
        MX: ['#62BC92', '#F8F5EA', '#D45C6B'], CL: ['#698EE0', '#F3F7FE', '#D55365'],
        UY: ['#78B9ED', '#F8FCFF', '#F4CE70'], CO: ['#F2CA52', '#567AC4', '#D95565'],
        PE: ['#D75464', '#FFF7F2'], CA: ['#D85260', '#FFF7F2'], PT: ['#58AF7A', '#DA505B', '#F1C76B'],
        AU: ['#6688C7', '#F4F6FC', '#CC5869'], NZ: ['#6688C7', '#F4F6FC', '#CC5869'],
        SE: ['#619BD3', '#F2CA53'], NO: ['#CC536A', '#F6F7F9', '#5B7BB8'],
        DK: ['#CD5365', '#F7F7F4'], FI: ['#698BCC', '#F4F8FC'], IS: ['#648DD5', '#FAFAF5', '#D75969'],
        NL: ['#CF5D6C', '#F6F6F8', '#6C8ACB'], BE: ['#EBC958', '#D85361', '#252527'],
        CH: ['#E06472', '#FFF5F4'], AT: ['#E06472', '#FFF5F4'], PL: ['#E0748D', '#FFFAF7'],
        GR: ['#7EA9EB', '#F6F9FD'], TR: ['#DB566A', '#FFF7F0'], RU: ['#F7F7FA', '#698BD0', '#DB5D70'],
        ZA: ['#5CB891', '#EED56D', '#D75E62'], EG: ['#D95868', '#FAF5E9', '#22242B'],
        MA: ['#D96372', '#59B384'], TH: ['#CC6371', '#E9E9F3', '#626DAB'],
        ID: ['#DD6570', '#FFF7F3'], PH: ['#7299DA', '#DB5E6C', '#F5D478'],
        VN: ['#D94F60', '#EBD053'], TW: ['#DE5B67', '#6889D1', '#F5F5F6'],
        IE: ['#72C5A0', '#F7F7F0', '#E5A66D'], CU: ['#6B92D5', '#F7F9FA', '#D25D70'],
        VE: ['#EAC858', '#6086CC', '#D85C6C'], BO: ['#DA5F63', '#EFCB53', '#63B382'],
        EC: ['#ECCD59', '#6D91D5', '#D96070'], PY: ['#D85D6D', '#F9F8F4', '#6D92DA'],
        CR: ['#6D90D1', '#F9F8F4', '#D9616C'], IL: ['#7CA5EA', '#F5F7FA'],
        UA: ['#729DE0', '#F0D063'], IR: ['#67B38B', '#F7F7F2', '#D95D6C'],
        SA: ['#63B894', '#F4F8F5'], PK: ['#66AE92', '#F6FAF5'], BD: ['#64B695', '#DE6772']
    };
    function node(tag, cls, text) {
        const el = document.createElement(tag);
        if (cls)
            el.className = cls;
        if (text !== undefined)
            el.textContent = String(text);
        return el;
    }
    function flagIcon(country) {
        const code = /^[A-Z]{2}$/.test(country) ? country : '';
        const frame = node('span', 'flag-icon');
        frame.setAttribute('aria-hidden', 'true');
        const fallback = node('span', 'flag-fallback', code || '—');
        frame.append(fallback);
        if (!code) return frame;
        const image = node('img', 'flag-image');
        image.alt = '';
        image.decoding = 'async';
        image.onload = () => { fallback.hidden = true; };
        image.onerror = () => { image.remove(); fallback.hidden = false; };
        // Argentina is rendered locally, so its flag is available offline too.
        const argentineFlag = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 90 60"><path fill="#75aadb" d="M0 0h90v60H0z"/><path fill="#fff" d="M0 20h90v20H0z"/><g fill="#f6b934" stroke="#ab7625" stroke-width=".3">' + Array.from({length: 32}, (_, i) => `<path d="M44 25 45 20.8 46 25Z" transform="rotate(${i * 11.25} 45 30)"/>`).join('') + '<circle cx="45" cy="30" r="5"/></g><g fill="#96621d"><circle cx="43.4" cy="29" r=".55"/><circle cx="46.6" cy="29" r=".55"/><path d="M43 32q2 1 4 0" fill="none" stroke="#96621d" stroke-width=".5"/></g></svg>';
        image.src = code === 'AR' ? 'data:image/svg+xml,' + encodeURIComponent(argentineFlag) : 'https://flagcdn.com/' + code.toLowerCase() + '.svg';
        frame.append(image);
        return frame;
    }
    function applyCountry(section, country) {
        if (section.dataset.colorCountry === country)
            return;
        section.dataset.country = country;
        section.dataset.colorCountry = country;
        const colors = palettes[country] || ['#A6BCD8', '#F3F5F8'];
        section.style.setProperty('--country-accent', colors[0]);
        section.style.setProperty('--country-second', colors[1]);
        section.style.setProperty('--country-third', colors[2] || colors[0]);
        // Actual flag colors for every ISO country; the local palette is a readable fallback.
        const flag = /^[A-Z]{2}$/.test(country) ? `url("https://flagcdn.com/w640/${country.toLowerCase()}.png")` : 'none';
        section.style.setProperty('--country-flag', flag);
    }
    function metric(box, label, value) {
        const card = node('div', 'insight-card metric-card');
        const icon = /hora/i.test(label) ? '◷' : /serie/i.test(label) ? '▣' : /género/i.test(label) ? '✦' : /reproducci/i.test(label) ? '▷' : '▤';
        const mark = node('span', 'metric-icon', icon);
        mark.setAttribute('aria-hidden', 'true');
        card.append(mark, node('strong', 'metric-value', typeof value === 'number' ? value.toLocaleString('es-AR') : value), node('span', 'small muted', label));
        box.append(card);
    }
    function bars(box, label, values, name) {
        const entries = Object.entries(values || {}).sort((a, b) => b[1] - a[1]).slice(0, 5);
        const card = node('section', 'insight-card chart-card');
        card.append(node('h3', '', label));
        const max = Math.max(1, ...entries.map(([, n]) => n));
        for (const [key, count] of entries) {
            const line = node('div', 'chart-line');
            const head = node('div', 'chart-line-head');
            head.append(node('span', '', name(key)), node('strong', '', count));
            const track = node('div', 'chart-track');
            const fill = node('span', 'chart-fill');
            fill.style.width = `${100 * count / max}%`;
            track.append(fill);
            line.append(head, track);
            card.append(line);
        }
        if (!entries.length)
            card.append(node('p', 'small muted', 'Sin datos todavía.'));
        box.append(card);
    }
    function insights(box, list, d, genreNames, countryName) {
        box.replaceChildren();
        metric(box, 'Películas distintas', d.movies);
        metric(box, 'Series empezadas', d.shows);
        metric(box, 'Horas de cine (aprox.)', Math.round(d.minutes / 60));
        bars(box, 'Tus géneros', d.genres, k => genreNames[k] || k);
        bars(box, 'Décadas favoritas', d.decades, k => k);
        bars(box, 'Cine del mundo', d.countries, k => /^[A-Z]{2}$/.test(k) ? countryName(k) : k);
        list.replaceChildren();
        for (const [name, value, target] of [['Viajá por cinco décadas', Object.keys(d.decades || {}).length, 5], ['Explorá diez géneros', Object.keys(d.genres || {}).length, 10], ['Cine de cinco países', Object.keys(d.countries || {}).length, 5], ['100 películas distintas', d.movies, 100]]) {
            const row = node('article', 'challenge-row');
            row.append(node('strong', '', name), node('span', 'small muted', `${Math.min(value, target)} / ${target}${value >= target ? ' · Completado ✓' : ''}`));
            const bar = node('progress');
            bar.max = target;
            bar.value = Math.min(value, target);
            bar.setAttribute('aria-label', name);
            row.append(bar);
            list.append(row);
        }
    }
    function months(box, counts) {
        const card = node('section', 'insight-card monthly-card');
        card.append(node('h3', '', 'Tu año, mes a mes'));
        const chart = node('div', 'month-chart'), max = Math.max(1, ...counts);
        counts.forEach((count, i) => { const col = node('div', 'month-col'); const bar = node('div', 'month-bar'); bar.style.height = `${Math.max(3, 100 * count / max)}%`; bar.setAttribute('aria-label', `${count} reproducciones`); const track = node('div', 'month-track'); track.append(bar); col.append(node('span', 'month-number', count), track, node('span', 'month-label', ['E', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'][i])); chart.append(col); });
        card.append(chart);
        box.append(card);
    }
    // Keep the calendar compact; reveal additional dates and entries on demand.
    const AGENDA_PAGE_DAYS = 3;
    const AGENDA_PAGE_ITEMS = 3;
    function agenda(box, rows, open, fetchArt) {
        box.replaceChildren();
        const days = new Map();
        for (const row of rows) {
            const date = row.date.slice(0, 10);
            if (!days.has(date)) days.set(date, []);
            days.get(date).push(row);
        }
        const dates = [...days.entries()].sort(([a], [b]) => a.localeCompare(b));
        let nextDay = 0;
        const moreDays = node('button', 'secondary agenda-more-days');
        moreDays.type = 'button';
        function renderDay(date, items) {
            const day = node('section', 'agenda-day');
            const heading = node('h3', 'agenda-date');
            heading.textContent = new Intl.DateTimeFormat('es-AR', {
                weekday: 'long', day: 'numeric', month: 'long'
            }).format(new Date(date + 'T12:00:00'));
            const grid = node('div', 'agenda-items');
            const more = node('button', 'textbutton agenda-more-items');
            more.type = 'button';
            let cursor = 0;
            function appendItems() {
                const artwork = [];
                for (const x of items.slice(cursor, cursor + AGENDA_PAGE_ITEMS)) {
                    const card = node(x.tmdb ? 'button' : 'article', 'agenda-card');
                    if (x.tmdb) {
                        card.type = 'button';
                        card.onclick = () => open({ ...x, id: 'tmdb-' + x.tmdb }, card);
                    }
                    const mark = node('span', 'agenda-mark', x.type === 'movie' ? '▤' : '▣');
                    mark.setAttribute('aria-hidden', 'true');
                    if (x.tmdb) artwork.push({ mark, type: x.type, id: x.tmdb });
                    const copy = node('span', 'agenda-copy');
                    copy.append(node('strong', '', x.title), node('span', 'small muted', x.episode || 'Película'));
                    card.append(mark, copy);
                    if (x.tmdb) card.append(node('span', 'agenda-arrow', '›'));
                    grid.append(card);
                }
                cursor = Math.min(items.length, cursor + AGENDA_PAGE_ITEMS);
                const remaining = items.length - cursor;
                more.hidden = remaining === 0;
                more.textContent = `Ver más (${remaining})`;
                loadAgendaArt(artwork, fetchArt);
            }
            more.onclick = appendItems;
            day.append(heading, grid, more);
            box.insertBefore(day, moreDays);
            appendItems();
        }
        function appendDays() {
            for (const [date, items] of dates.slice(nextDay, nextDay + AGENDA_PAGE_DAYS)) {
                renderDay(date, items);
            }
            nextDay = Math.min(dates.length, nextDay + AGENDA_PAGE_DAYS);
            moreDays.hidden = nextDay === dates.length;
            moreDays.textContent = 'Ver más días';
        }
        moreDays.onclick = appendDays;
        box.append(moreDays);
        appendDays();
    }
    function loadAgendaArt(artwork, fetchArt) {
        if (!fetchArt || !('IntersectionObserver' in global))
            return;
        const queue = [], lookup = new Map(artwork.map(x => [x.mark, x]));
        let busy = false;
        async function flush() { if (busy || !queue.length)
            return; busy = true; const batch = queue.splice(0, 8); try {
            const data = await fetchArt(batch.map(({ type, id }) => ({ type, id })));
            const map = new Map(data.items.map(x => [x.key, x.poster]));
            for (const x of batch) {
                const poster = map.get(x.type + ':' + x.id);
                if (poster && x.mark.isConnected) {
                    const img = node('img');
                    img.src = poster;
                    img.alt = '';
                    img.loading = 'lazy';
                    img.onerror = () => img.remove();
                    x.mark.append(img);
                }
            }
        }
        catch { }
        finally {
            busy = false;
            flush();
        } }
        const observer = new IntersectionObserver(entries => { for (const e of entries) {
            if (!e.isIntersecting)
                continue;
            observer.unobserve(e.target);
            const x = lookup.get(e.target);
            if (x && e.target.isConnected)
                queue.push(x);
        } flush(); }, { rootMargin: '100px' });
        for (const x of artwork)
            observer.observe(x.mark);
    }
    global.RandomPresentation = { flagIcon, applyCountry, metric, insights, months, agenda };
})(globalThis);
