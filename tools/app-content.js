/*
 * Writes app/content.json, the one file the iPhone app reads. Called by build.js.
 *
 * It holds every review and article in full, so the app works without a connection.
 * If the shape of this file ever changes in a way the installed app could not read, raise SCHEMA:
 * older versions of the app then keep what they have and ask for an update.
 */
const fs = require('fs');
const crypto = require('crypto');
const SCHEMA = 1;

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0', mdash: '—', ndash: '–', hellip: '…', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“' };
const decode = function (s) {
    return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, function (whole, name) {
        if (name[0] !== '#') return ENTITIES[name] || whole;
        return String.fromCodePoint(name[1].toLowerCase() === 'x' ? parseInt(name.slice(2), 16) : Number(name.slice(1)));
    });
};
/* Plain text, except that <em> and <strong> stay: the app draws those as italic and bold. */
const prose = function (html) {
    return decode(html
        .replace(/<(\/?)(?:i|em)\b[^>]*>/gi, '\u0001$1em\u0002').replace(/<(\/?)(?:b|strong)\b[^>]*>/gi, '\u0001$1strong\u0002')
        .replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim()
        .replace(/\u0001/g, '<').replace(/\u0002/g, '>');
};
const plain = function (html) { return prose(html).replace(/<\/?(?:em|strong)>/g, ''); };

/* The site keeps the swearing; the app shows the clean wording stored beside it, for its age rating. */
const readPage = function (file) {
    return fs.readFileSync(file, 'utf8').replace(/<span class="explicit" data-clean="([^"]*)">[\s\S]*?<\/span>/g, function (whole, clean) { return clean; });
};

/* Every element with this class, in page order. These never contain another element of the same tag, apart from divs (see ranking). */
const all = function (html, tag, cls) {
    return Array.from(html.matchAll(new RegExp('<' + tag + '\\b[^>]*class="' + cls + '"[^>]*>([\\s\\S]*?)</' + tag + '>', 'g')), function (m) { return m[1]; });
};
const first = function (html, tag, cls) { return all(html, tag, cls)[0] || ''; };
const heading = function (html) { return plain((html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1] || ''); };
const parts = function (line) { return line.split('‧').map(function (s) { return s.trim(); }).filter(Boolean); };

/* The hash changes when a picture is replaced, so the app knows to fetch it again. */
function image(file) {
    if (!file || !fs.existsSync(file)) return undefined;
    return { path: file, hash: crypto.createHash('sha1').update(fs.readFileSync(file)).digest('hex').slice(0, 10) };
}

function review(item, kind, streaming, problems) {
    const html = readPage(item.url);
    const meta = parts(plain(first(html, 'p', 'review-meta')));
    const minutes = meta.find(function (m) { return / min read$/.test(m); });
    const film = kind === 'movie' ? streaming[item.slug] || undefined : undefined;
    const out = {
        id: item.slug,
        kind: kind,
        title: item.title,
        summary: item.desc,
        tagline: plain(first(html, 'p', 'review-tagline')),
        url: item.url,
        date: item.date,
        rating: item.rating,
        genre: item.genre,
        publisher: item.publisher,
        platform: item.platform,
        categories: item.categories || [],
        facts: meta.filter(function (m) { return !/ min read$/.test(m) && !/^Reviewed /.test(m); }),
        readMinutes: minutes ? parseInt(minutes, 10) : undefined,
        imdb: (html.match(/data-imdbid="(tt\d+)"/) || [])[1],
        poster: image(item.poster),
        header: image(item.reviewImage),
        topQuote: plain(first(html, 'p', 'top_quote')) || undefined,
        /* Section headings go out as a paragraph that is all <strong>, so every installed app shows them in bold. */
        body: Array.from(html.matchAll(/<(p|h2)\b[^>]*class="(review-paragraph|review-heading)"[^>]*>([\s\S]*?)<\/\1>/g), function (m) {
            const text = prose(m[3]);
            return text && m[1] === 'h2' ? '<strong>' + text + '</strong>' : text;
        }).filter(Boolean),
        closing: prose(first(html, 'p', 'bottom_quote')) || undefined,
        similar: item.similarSlugs || [],
        franchise: item.franchise,
        editorsPick: item.editorsPick,
        featuredQuote: item.featuredQuote,
        hiddenGem: item.hiddenGem,
        watch: film && {
            justwatch: film.justwatch,
            on: Object.keys(film.on).map(function (key) { return { service: key, url: film.on[key] }; }),
            rent: Boolean(film.rent)
        }
    };
    if (!out.body.length) problems.push(item.url + ' has no review text the app can read');
    return out;
}

function article(item, problems) {
    const html = readPage(item.url);
    const byline = parts(plain(first(html, 'p', 'byline')));
    const minutes = byline.find(function (m) { return / min read$/.test(m); });
    const updated = byline.map(function (m) { return (m.match(/^Updated (.+)$/) || [])[1]; }).find(Boolean);
    const out = {
        id: item.url.split('/').pop().replace('.html', ''),
        title: item.title,
        heading: heading(html) || item.title,
        kind: item.type.toLowerCase(),
        url: item.url,
        date: item.date,
        updated: updated ? new Date(updated + ' 12:00 UTC').toISOString().slice(0, 10) : undefined,
        readMinutes: minutes ? parseInt(minutes, 10) : undefined,
        image: image(item.image),
        subtitle: plain(first(html, 'p', 'subtitle')) || undefined,
        body: [],
        entries: []
    };
    if (html.includes('class="ranking-wrap"')) {
        const wrap = html.slice(html.indexOf('class="ranking-wrap"'), html.indexOf('</main>'));
        const list = wrap.indexOf('class="ranking-list"');
        const intro = list < 0 ? wrap : wrap.slice(0, list);
        out.quote = plain(first(intro, 'div', 'intro-quote')) || undefined;
        out.body = Array.from(intro.matchAll(/<p>([\s\S]*?)<\/p>/g), function (m) { return prose(m[1]); });
        out.closing = prose(first(wrap, 'p', 'closing-note')) || undefined;
        out.entries = wrap.split(/<div class="rank-entry[^"]*">/).slice(1).map(function (entry) {
            const h2 = (entry.match(/<h2[^>]*>([\s\S]*?)<\/h2>/) || [])[1] || '';
            const score = plain(first(entry, 'div', 'stars')).match(/([\d.]+)\s*\/\s*5/);
            return {
                rank: parseInt(plain(first(entry, 'div', 'rank-num')), 10),
                title: plain(h2),
                page: (h2.match(/href="\.\.\/([^"]+)"/) || [])[1],
                detail: plain(first(entry, 'div', 'rank-meta')) || undefined,
                rating: score ? Number(score[1]) : undefined,
                body: Array.from(entry.matchAll(/<p>([\s\S]*?)<\/p>/g), function (m) { return prose(m[1]); })
            };
        });
        if (!out.entries.length) problems.push(item.url + ' is a ranking with no entries the app can read');
        out.entries.forEach(function (e) {
            if (!e.rank || !e.title || !e.body.length) problems.push(item.url + ' has a ranking entry the app cannot read: ' + (e.title || 'no title'));
        });
    } else {
        out.body = all(html, 'p', 'article-paragraph').map(prose).filter(Boolean);
    }
    if (!out.body.length) problems.push(item.url + ' has no text the app can read');
    return out;
}

function about() {
    const html = fs.readFileSync('about.html', 'utf8');
    return html.split('<div class="about-section">').slice(1).map(function (section) {
        return {
            heading: plain((section.match(/<h[12][^>]*>([\s\S]*?)<\/h[12]>/) || [])[1] || ''),
            body: Array.from(section.matchAll(/<(p|li)>([\s\S]*?)<\/\1>/g), function (m) { return (m[1] === 'li' ? '• ' : '') + prose(m[2]); })
        };
    });
}

module.exports = function (data, problems) {
    const reviews = [].concat(
        data.reviews.map(function (r) { return review(r, 'movie', data.streaming, problems); }),
        data.games.map(function (r) { return review(r, 'game', {}, problems); }),
        data.comics.map(function (r) { return review(r, 'comic', {}, problems); })
    );
    const articles = data.articles.map(function (a) { return article(a, problems); });
    articles.forEach(function (a) {
        a.entries.forEach(function (e) {
            const match = reviews.find(function (r) { return r.url === e.page; });
            if (e.page && !match) problems.push(a.url + ' links "' + e.title + '" to a page that is not a review');
            e.review = match && match.id;
            delete e.page;
        });
    });
    [reviews, articles].forEach(function (list) {
        const seen = new Set();
        list.forEach(function (x) {
            if (seen.has(x.id)) problems.push('two entries share the name "' + x.id + '"; the app needs each to be different');
            seen.add(x.id);
        });
    });
    const content = {
        streamingChecked: data.streamingChecked,
        services: Object.keys(data.platforms).map(function (key) {
            return { id: key, name: data.platforms[key].name, note: data.platforms[key].note };
        }),
        omdbKey: data.omdbKey,
        about: about(),
        reviews: reviews,
        articles: articles
    };
    const body = JSON.stringify(content);
    return JSON.stringify({ schema: SCHEMA, version: crypto.createHash('sha1').update(body).digest('hex').slice(0, 12) }).slice(0, -1) + ',' + body.slice(1) + '\n';
};
