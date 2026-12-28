/*
 * Adds the shared parts of every review page: Newer / Older links and "More Reviews".
 * The structured data for search engines is written into each page by tools/build.js. Load it after the three data files.
 */
/* Newer / Older links and "More Reviews" for one review. tools/build.js uses it too. */
function rtReviewExtras(data, section, everything) {
function buildPrevNext() {
    const sorted = section.slice().sort(function (a, b) { return a.date.localeCompare(b.date); });
    const i = sorted.indexOf(data);
    const older = sorted[i - 1];
    const newer = sorted[i + 1];
    function link(item, cls, label) {
        if (!item) return '<span></span>';
        return '<a href="' + item.slug + '.html" class="rt-prevnext-link ' + cls + '">' +
            '<span class="rt-prevnext-label">' + label + '</span>' +
            '<span class="rt-prevnext-title">' + rtEscapeHtml(item.title) + '</span>' +
        '</a>';
    }
    return '<nav class="rt-prevnext" aria-label="Newer and older reviews">' +
        link(newer, 'rt-prevnext-prev', '&#8592; Newer') +
        link(older, 'rt-prevnext-next', 'Older &#8594;') +
    '</nav>';
}

/* Hand-picked similar reviews first, topped up to four with the best of the same section. */
function buildRelated() {
    const picks = (data.similarSlugs || [])
        .map(function (s) { return everything.find(function (d) { return d.slug === s; }); })
        .filter(Boolean);
    section.slice().sort(function (a, b) { return b.rating - a.rating; }).forEach(function (d) {
        if (picks.length < 4 && d !== data && picks.indexOf(d) === -1) picks.push(d);
    });
    return '<section class="related-reviews">' +
        '<h2 class="related-heading">More Reviews</h2>' +
        '<div class="related-grid">' +
            picks.slice(0, 4).map(function (item) {
                return '<a href="../' + item.url + '" class="related-card">' +
                    '<img src="../' + item.poster + '" alt="" data-title="' + rtEscapeHtml(item.title) + '" width="200" height="300" loading="lazy" decoding="async" onerror="rtImgFallback(this)">' +
                    '<span class="related-title">' + rtEscapeHtml(item.title) + '</span>' +
                '</a>';
            }).join('') +
        '</div>' +
    '</section>';
}

    return '<div class="rt-share-row"></div>' + buildPrevNext() + buildRelated();
}

(function () {
    const article = document.querySelector('.movie-review');
    if (!article) return;

    const slug = location.pathname.split('/').pop().replace(/\.html?$/, '');
    const everything = [].concat(allReviews, allComics, allGames);
    const section = [allReviews, allComics, allGames].find(function (list) {
        return list.some(function (d) { return d.slug === slug; });
    });
    if (!section) return;
    const data = section.find(function (d) { return d.slug === slug; });


    /* Remember this review so search can list it under "Recently Viewed". */
    (function () {
        const KEY = 'rt_recently_viewed';
        try {
            const seen = JSON.parse(localStorage.getItem(KEY) || '[]').filter(function (r) { return r.url !== data.url; });
            seen.unshift({ title: data.title, url: data.url });
            localStorage.setItem(KEY, JSON.stringify(seen.slice(0, 8)));
        } catch (e) { /* storage unavailable */ }
    })();

    /* Usually already in the page, from tools/build.js */
    const mount = document.getElementById('rt-related-mount');
    if (mount) mount.outerHTML = rtReviewExtras(data, section, everything);

})();
