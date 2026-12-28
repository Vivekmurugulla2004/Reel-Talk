/*
 * Run after adding or changing a review, article or image:
 *
 *     node tools/build.js
 *
 * It needs nothing installed except Node. It:
 *   - rewrites sitemap.xml and feed.xml from the files in JS/
 *   - lets a film into the homepage banner once its header image exists
 *   - sets the picture shown when a page is shared (the Reel Talk card until the real one exists)
 *   - tells the browser to fetch the first banner image early
 *   - rewrites app/content.json, which the iPhone app reads
 *   - lists anything missing or broken
 */
const fs = require('fs');
const path = require('path');
process.chdir(path.join(__dirname, '..'));

const SITE = 'https://reeltalkhub.com/';
const SHARE_IMAGE = 'Images/Main/share.png';
const read = function (f) { return fs.readFileSync(f, 'utf8'); };
const load = function (file, name) { return new Function(read('JS/' + file) + '; return ' + name)(); };
const xml = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
const url = function (p) { return SITE + encodeURI(p); };
function save(file, text) {
    if (fs.existsSync(file) && read(file) === text) return;
    fs.writeFileSync(file, text);
    console.log('updated  ' + file);
}

const reviews = load('reviews-data.js', 'allReviews');
const comics = load('comics-data.js', 'allComics');
const games = load('games-data.js', 'allGames');
const articles = load('articles-data.js', 'allArticles');
const everything = [].concat(reviews, comics, games);
const problems = [];

/* ---------- Banner: only films whose header image exists ---------- */
reviews.forEach(function (r) {
    if (fs.existsSync(r.reviewImage)) delete r.heroEligible;
    else r.heroEligible = false;
});
save('JS/reviews-data.js', 'const allReviews = ' + JSON.stringify(reviews, null, 2) + ';\n');

const newestFirst = function (a, b) { return b.date.localeCompare(a.date); };
const firstSlide = reviews.filter(function (r) { return r.heroEligible !== false; }).sort(newestFirst)[0];
save('index.html', read('index.html').replace(/(<!-- first-banner-image -->)[\s\S]*?(<!-- \/first-banner-image -->)/,
    '$1<link rel="preload" as="image" href="' + encodeURI(firstSlide.reviewImage) + '" fetchpriority="high">$2'));

/* ---------- Share images ---------- */
everything.map(function (r) { return { url: r.url, image: r.reviewImage }; })
    .concat(articles.map(function (a) { return { url: a.url, image: a.image }; }))
    .forEach(function (p) {
        if (!fs.existsSync(p.url)) { problems.push('no page for ' + p.url); return; }
        /* Social apps do not show .avif pictures */
        const image = fs.existsSync(p.image) && !p.image.endsWith('.avif') ? p.image : SHARE_IMAGE;
        save(p.url, read(p.url).replace(/(<meta property="og:image" content=")[^"]*/, '$1' + url(image)));
    });

/* ---------- Sitemap ---------- */
const longDate = function (d) { return new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }); };
const latest = function (list) { return list.slice().sort(newestFirst)[0].date; };
const entries = [
    ['', latest(everything.concat(articles)), '1.0'],
    ['reviews.html', latest(reviews), '0.9'],
    ['games.html', latest(games), '0.9'],
    ['comics.html', latest(comics), '0.9'],
    ['articles.html', latest(articles), '0.9'],
    ['about.html', null, '0.5'],
    ['support.html', null, '0.3'],
    ['privacy.html', null, '0.3']
].concat(everything.concat(articles).sort(newestFirst).map(function (p) { return [p.url, p.date, '0.8']; }));
save('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    entries.map(function (e) {
        return '  <url><loc>' + url(e[0]) + '</loc>' + (e[1] ? '<lastmod>' + e[1] + '</lastmod>' : '') + '<priority>' + e[2] + '</priority></url>\n';
    }).join('') + '</urlset>\n');

/* ---------- RSS feed: the 30 newest reviews and articles ---------- */
const decode = function (s) { return s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'); };
const summary = function (p) { return p.desc || decode((read(p.url).match(/<meta name="description" content="([^"]*)/) || [])[1] || ''); };
const items = everything.concat(articles).sort(newestFirst).slice(0, 30);
const rssDate = function (d) { return new Date(d + 'T12:00:00Z').toUTCString(); };
save('feed.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">\n<channel>\n' +
    '  <title>Reel Talk</title>\n  <link>' + SITE + '</link>\n  <description>Movie, game and comic reviews.</description>\n  <language>en-us</language>\n' +
    '  <atom:link href="' + SITE + 'feed.xml" rel="self" type="application/rss+xml"/>\n' +
    items.map(function (p) {
        return '  <item>\n    <title>' + xml(p.title) + '</title>\n    <link>' + url(p.url) + '</link>\n    <guid>' + url(p.url) + '</guid>\n' +
            '    <pubDate>' + rssDate(p.date) + '</pubDate>\n    <description>' + xml(summary(p)) + '</description>\n  </item>\n';
    }).join('') + '</channel>\n</rss>\n');

/* ---------- For search engines ----------
   Google reads these from the HTML itself. Pages built in the browser can be read late or not at all,
   which once left a review without its rating in Search Console. */
const esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
/* Replaces what is between two markers, adding the markers the first time. */
function fill(file, name, html, before) {
    const start = '<!-- rt:' + name + ' -->', end = '<!-- /rt:' + name + ' -->';
    let page = read(file);
    if (page.includes(start)) page = page.slice(0, page.indexOf(start)) + start + html + end + page.slice(page.indexOf(end) + end.length);
    else if (page.includes(before)) page = page.replace(before, start + html + end + before);
    else return problems.push(file + ' has no place for the ' + name + ' section');
    save(file, page);
}
const jsonLd = function (data) { return '\n    <script type="application/ld+json">' + JSON.stringify(data).replace(/</g, '\\u003c') + '</script>\n    '; };
const publisher = { '@type': 'Organization', name: 'Reel Talk', url: SITE };
/* "Reel Talk > Movies > Drive" under the result, in place of the address */
const breadcrumbs = function (trail) {
    return { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: trail.map(function (t, i) {
        return { '@type': 'ListItem', position: i + 1, name: t[0], item: t[1] ? url(t[1]) : SITE };
    }) };
};

[[reviews, 'Movie', 'reviews.html', 'Movies'], [comics, 'Book', 'comics.html', 'Comics'], [games, 'VideoGame', 'games.html', 'Games']].forEach(function (pair) {
    pair[0].forEach(function (r) {
        if (!fs.existsSync(r.url)) return;
        const released = r.title.match(/^(.*) \((\d{4})\)$/);
        const imdb = (read(r.url).match(/data-imdbid="(tt\d+)"/) || [])[1];
        fill(r.url, 'ld', jsonLd([{
            '@context': 'https://schema.org',
            '@type': 'Review',
            name: r.title + ' Review',
            url: url(r.url),
            itemReviewed: {
                '@type': pair[1],
                name: released ? released[1] : r.title,
                image: url(r.poster),
                genre: r.genre || undefined,
                dateCreated: released ? released[2] : undefined,
                sameAs: imdb ? 'https://www.imdb.com/title/' + imdb + '/' : undefined
            },
            reviewRating: { '@type': 'Rating', ratingValue: r.rating, bestRating: 5, worstRating: 0.5 },
            author: publisher,
            publisher: publisher,
            datePublished: r.date,
            description: r.desc
        }, breadcrumbs([['Home', ''], [pair[3], pair[2]], [r.title, r.url]])]), '</head>');
    });
});
articles.forEach(function (a) {
    if (!fs.existsSync(a.url)) return;
    fill(a.url, 'ld', jsonLd([{
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: a.title,
        url: url(a.url),
        image: url(a.image),
        datePublished: a.date,
        dateModified: a.updated || a.date,
        author: publisher,
        publisher: publisher
    }, breadcrumbs([['Home', ''], ['Articles', 'articles.html'], [a.title, a.url]])]), '</head>');
});
/* Gives Google the site's name for its results */
fill('index.html', 'site', jsonLd({ '@context': 'https://schema.org', '@type': 'WebSite', name: 'Reel Talk', alternateName: 'Reel Talk Hub', url: SITE }), '</head>');

/* Each review's picture, described for search engines and screen readers */
[[reviews, 'A scene from '], [comics, 'Artwork from '], [games, 'A screenshot from ']].forEach(function (pair) {
    pair[0].forEach(function (r) {
        if (!fs.existsSync(r.url)) return;
        save(r.url, read(r.url).replace(/(<img fetchpriority="high"[^>]*? alt=")[^"]*/, '$1' + esc(pair[1] + r.title)));
    });
});

/* Titles longer than Google shows lose their end, so the long ones go without the site's name */
['.', 'Reviews', 'Comic', 'Games', 'Articles'].flatMap(function (dir) {
    return fs.readdirSync(dir).filter(function (f) { return f.endsWith('.html'); }).map(function (f) { return path.join(dir, f); });
}).forEach(function (page) {
    save(page, read(page).replace(/<title>(.{50,}?) - Reel Talk<\/title>/, function (all, title) { return all.length - 15 > 60 ? '<title>' + title + '</title>' : all; }));
});

/* The parts of pages that the browser scripts would otherwise draw. The same functions run in both places. */
const browser = new Function('document', 'location', ['shared.js', 'reviews-data.js', 'comics-data.js', 'games-data.js', 'articles-data.js', 'rt-cards.js', 'home-render.js', 'review-components.js', 'article-components.js']
    .map(function (f) { return read('JS/' + f); }).join('\n;\n') + '; return { rtHomeSections: rtHomeSections, rtHomeCount: rtHomeCount, rtLatestArticles: rtLatestArticles, rtReviewExtras: rtReviewExtras, rtMoreArticles: rtMoreArticles, rtTitleKey: rtTitleKey, reviews: allReviews, comics: allComics, games: allGames, articles: allArticles };')(
    { addEventListener: function () {}, querySelector: function () { return null; }, querySelectorAll: function () { return []; }, getElementById: function () { return null; } }, { pathname: '' });
(function () {
    let home = read('index.html');
    ['movies', 'games', 'comics', 'articles'].forEach(function (kind) {
        home = home.replace(new RegExp('(data-count="' + kind + '">)[^<]*'), '$1' + browser.rtHomeCount(kind));
    });
    home = home.replace(/(<div id="rt-home-dynamic">)[\s\S]*?(<\/div>\n\n        <section class="home-section">)/, '$1' + browser.rtHomeSections() + '$2');
    home = home.replace(/(<div class="popular-posts-grid" id="recent-posts-grid">)[\s\S]*?(<\/div>\n            <div class="section-cta">)/, '$1' + browser.rtLatestArticles() + '$2');
    save('index.html', home);
})();
[[browser.reviews, 'Reviews'], [browser.comics, 'Comic'], [browser.games, 'Games']].forEach(function (pair) {
    const all = [].concat(browser.reviews, browser.comics, browser.games);
    pair[0].forEach(function (r) {
        if (!fs.existsSync(r.url)) return;
        let page = read(r.url);
        const html = browser.rtReviewExtras(r, pair[0], all);
        if (page.includes('<div id="rt-related-mount"></div>')) page = page.replace('<div id="rt-related-mount"></div>', '<!-- rt:related -->' + html + '<!-- /rt:related -->');
        else page = page.replace(/<!-- rt:related -->[\s\S]*?<!-- \/rt:related -->/, function () { return '<!-- rt:related -->' + html + '<!-- /rt:related -->'; });
        save(r.url, page);
    });
});
browser.articles.forEach(function (a) {
    if (!fs.existsSync(a.url)) return;
    let page = read(a.url);
    // Rankings link each film to its review, as the page script did
    const byKey = {};
    browser.reviews.forEach(function (r) { byKey[browser.rtTitleKey(r.title)] = r; });
    page = page.replace(/(<div class="rank-entry[\s\S]*?<h2[^>]*>)([^<]+)(<\/h2>)/g, function (all, open, title, close) {
        const review = byKey[browser.rtTitleKey(title.trim())];
        return review ? open + '<a href="../' + review.url + '">' + esc(title.trim()) + '</a>' + close : all;
    });
    const more = '<!-- rt:more -->' + browser.rtMoreArticles(a) + '<!-- /rt:more -->';
    page = page.includes('<!-- rt:more -->') ? page.replace(/<!-- rt:more -->[\s\S]*?<!-- \/rt:more -->/, function () { return more; }) : page.replace(/(\s*)<\/main>/, function (all, space) { return more + space + '</main>'; });
    save(a.url, page);
});

/* The listing pages, already filled in. The browser scripts see the cards are there and leave them. */
const stars = function (rating) { return '★'.repeat(Math.floor(rating)) + (rating % 1 ? '½' : ''); };
[['reviews.html', reviews], ['games.html', games], ['comics.html', comics]].forEach(function (pair) {
    const cards = pair[1].map(function (item, i) {
        const title = esc(item.title);
        return '<div class="' + [item.platform, item.publisher].concat(item.categories || []).filter(Boolean).join(' ') + '" data-date="' + item.date + '" data-rating="' + item.rating + '">' +
            '<a class="cover-link" href="' + item.url + '" tabindex="-1" aria-hidden="true">' +
                '<img loading="' + (i < 8 ? 'eager' : 'lazy') + '" decoding="async" src="' + item.poster + '" alt="" data-title="' + title + '" width="225" height="337" onerror="rtImgFallback(this)">' +
                '<span class="card-stars">' + stars(item.rating) + '</span>' +
            '</a>' +
            '<a href="' + item.url + '" aria-label="' + title + ', ' + item.rating + ' out of 5 stars">' + title + '</a></div>';
    }).join('');
    save(pair[0], read(pair[0]).replace(/(<div class="Review_Card" id="review-grid"[^>]*>)[\s\S]*?(<\/div>\n    <\/main>)/, '$1' + cards + '$2'));
});
save('articles.html', read('articles.html').replace(/(<div class="articles-feed" id="articles-feed">)[\s\S]*?(<\/div>\n    <\/main>)/, '$1' +
    articles.slice().sort(newestFirst).map(function (a, i) {
        return '<a href="' + a.url + '" class="post-card" data-type="' + a.type + '">' +
            '<div class="post-card-img-wrap"><img src="' + a.image + '" alt="" width="600" height="338" decoding="async" loading="' + (i < 3 ? 'eager' : 'lazy') + '"></div>' +
            '<div class="post-card-body"><span class="post-tag">' + a.type + '</span><h2 class="post-title">' + a.title + '</h2><span class="post-date">' + longDate(a.date) + '</span></div></a>';
    }).join('') + '$2'));

/* ---------- Checks ---------- */
const listed = new Set(everything.concat(articles).map(function (p) { return p.url; }));
const pages = fs.readdirSync('.').filter(function (f) { return f.endsWith('.html'); });
['Reviews', 'Comic', 'Games', 'Articles'].forEach(function (dir) {
    fs.readdirSync(dir).filter(function (f) { return f.endsWith('.html'); }).forEach(function (f) {
        pages.push(dir + '/' + f);
        if (!listed.has(dir + '/' + f)) problems.push(dir + '/' + f + ' is not in any file in JS/, so nothing links to it');
    });
});
/* The newsletter box and footer, written into every page so that links such as Privacy are there without JavaScript */
pages.forEach(function (file) {
    const root = file === '404.html' ? '/' : file.includes('/') ? '../' : '';
    const html = '<section class="newsletter-section" id="newsletter" aria-labelledby="newsletter-heading"><div class="newsletter-inner">' +
            '<div><h2 class="newsletter-heading" id="newsletter-heading">Stay in the Loop</h2>' +
            '<p class="newsletter-desc">New reviews and articles in one email. No spam, unsubscribe anytime.</p></div>' +
            '<a class="newsletter-btn" href="https://reeltalkhub.beehiiv.com/subscribe" target="_blank" rel="noopener">Subscribe by email</a>' +
        '</div></section>' +
        '<footer class="site-footer"><div class="footer-inner">' +
            '<p class="footer-text">&copy; ' + new Date().getFullYear() + ' Reel Talk</p>' +
            '<ul class="footer-links">' +
                '<li><a href="' + root + 'about.html">About</a></li>' +
                '<li><a href="https://boxd.it/4HvP3">Letterboxd</a></li>' +
                '<li><a href="https://www.instagram.com/reeltalk_hub">Instagram</a></li>' +
                '<li><a href="' + root + 'feed.xml">RSS</a></li>' +
                '<li><a href="' + root + 'support.html">Support</a></li>' +
                '<li><a href="' + root + 'privacy.html">Privacy</a></li>' +
            '</ul>' +
        '</div></footer>';
    let page = read(file);
    if (page.includes('<div id="rt-footer-mount"></div>')) page = page.replace('<div id="rt-footer-mount"></div>', '<!-- rt:footer -->' + html + '<!-- /rt:footer -->');
    else page = page.replace(/<!-- rt:footer -->[\s\S]*?<!-- \/rt:footer -->/, function () { return '<!-- rt:footer -->' + html + '<!-- /rt:footer -->'; });
    if (!page.includes('<!-- rt:footer -->')) problems.push(file + ' has no place for the footer');
    save(file, page);
});
const expected = new Set(reviews.flatMap(function (r) { return [r.poster, r.reviewImage]; }));
const missingImages = new Set(Array.from(expected).filter(function (f) { return !fs.existsSync(f); }));
/* A picture saved from a web page can turn out to be the page itself, and a huge one slows the site down. */
expected.forEach(function (f) {
    if (missingImages.has(f)) return;
    const data = fs.readFileSync(f);
    if (/^\s*</.test(data.toString('latin1', 0, 200))) problems.push(f + ' is a saved web page, not a picture');
    if (data.length > 600 * 1024) problems.push(f + ' is ' + Math.round(data.length / 1024) + ' KB. Shrink it to under 600 KB');
});
pages.forEach(function (page) {
    for (const m of read(page).matchAll(/(?:href|src)="([^"#?]+)/g)) {
        if (/^(https?:|mailto:|data:)/.test(m[1])) continue;
        const target = path.join(m[1].startsWith('/') ? '.' : path.dirname(page), decodeURIComponent(m[1]));
        if (!fs.existsSync(target) && !missingImages.has(target)) problems.push(page + ' points to a missing file: ' + target);
    }
});
everything.forEach(function (r) {
    if (!fs.existsSync(r.url)) return;
    const page = read(r.url);
    const score = (page.match(/rating-score">\s*([^<]*?)\s*</) || [])[1];
    if (score !== r.rating + ' / 5') problems.push(r.url + ' shows ' + score + ' but its data says ' + r.rating);
    if (!page.includes('Reviewed ' + longDate(r.date))) problems.push(r.url + ' shows a different review date from its data (' + r.date + ')');
    (r.similarSlugs || []).forEach(function (s) {
        if (!everything.some(function (d) { return d.slug === s; })) problems.push(r.slug + ' lists "' + s + '" as similar, but there is no such review');
    });
});

const films = load('streaming-data.js', 'streaming');
reviews.forEach(function (r) {
    if (!(r.slug in films)) problems.push(r.slug + ' has no Where to Watch entry in JS/streaming-data.js');
    const shown = (read(r.url).match(/review-meta">\s*([^‧]+?)\s*‧/) || [])[1];
    if (shown !== r.genre) problems.push(r.url + ' shows the genre "' + shown + '" but its data says "' + r.genre + '"');
});
const checked = load('streaming-data.js', 'streamingChecked');

/* ---------- Content for the app ---------- */
const omdb = new Function('document', read('JS/omdb.js') + '; return { platforms: PLATFORMS, omdbKey: OMDB_API_KEY }')({ addEventListener: function () {} });
Object.keys(films).filter(function (slug) { return films[slug]; }).forEach(function (slug) {
    Object.keys(films[slug].on).forEach(function (key) {
        if (!omdb.platforms[key]) problems.push('JS/streaming-data.js lists the unknown service "' + key + '" for ' + slug);
    });
});
const missingPage = everything.concat(articles).some(function (p) { return !fs.existsSync(p.url); });
if (!missingPage) {
    const before = problems.length;
    const content = require('./app-content.js')({
        reviews: reviews, games: games, comics: comics, articles: articles,
        streaming: films, streamingChecked: checked, platforms: omdb.platforms, omdbKey: omdb.omdbKey
    }, problems);
    fs.mkdirSync('app', { recursive: true });
    if (problems.length === before) save('app/content.json', content);
}

const age = Math.floor((Date.now() - new Date(checked)) / 86400000);

console.log('\n' + everything.length + ' reviews, ' + articles.length + ' articles, ' + pages.length + ' pages.');
if (missingImages.size) console.log('\nImages still to add (' + missingImages.size + '):\n  ' + Array.from(missingImages).join('\n  '));
if (age > 60) console.log('\nWhere to Watch was last checked ' + age + ' days ago. Services change often, so it is worth another look.');
console.log(problems.length ? '\nProblems (' + problems.length + '):\n  ' + problems.join('\n  ') : '\nNo problems found.');
if (problems.length) process.exitCode = 1;
