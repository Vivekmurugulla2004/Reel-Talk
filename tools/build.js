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

/* ---------- Checks ---------- */
const listed = new Set(everything.concat(articles).map(function (p) { return p.url; }));
const longDate = function (d) { return new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }); };
const pages = fs.readdirSync('.').filter(function (f) { return f.endsWith('.html'); });
['Reviews', 'Comic', 'Games', 'Articles'].forEach(function (dir) {
    fs.readdirSync(dir).filter(function (f) { return f.endsWith('.html'); }).forEach(function (f) {
        pages.push(dir + '/' + f);
        if (!listed.has(dir + '/' + f)) problems.push(dir + '/' + f + ' is not in any file in JS/, so nothing links to it');
    });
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
