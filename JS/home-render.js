/* Homepage sections built from the review data: featured pick, picks, hidden gems, franchises. */

function rtBuildFeatured(item) {
    return '<section class="rt-featured reveal" aria-label="Featured review">' +
        '<a class="rt-featured-media" href="' + item.url + '" tabindex="-1" aria-hidden="true">' +
            '<img src="' + item.reviewImage + '" alt="" loading="lazy" width="700" height="394" onerror="rtImgFallback(this)">' +
        '</a>' +
        '<div class="rt-featured-body">' +
            '<span class="rt-eyebrow">Editor’s Pick</span>' +
            '<h2 class="rt-featured-title"><a href="' + item.url + '">' + rtEscapeHtml(item.title) + '</a></h2>' +
            '<span class="rt-featured-rating" role="img" aria-label="' + item.rating + ' out of 5 stars">' + rtStars(item.rating) + '</span>' +
            '<p class="rt-featured-quote">' + rtEscapeHtml(item.featuredQuote || item.desc) + '</p>' +
            '<a class="rt-featured-cta" href="' + item.url + '">Read the Full Review &#8594;</a>' +
        '</div>' +
    '</section>';
}

function rtFranchises(items) {
    const byName = {};
    items.forEach(function (d) {
        if (d.franchise) (byName[d.franchise.name] = byName[d.franchise.name] || []).push(d);
    });
    return Object.keys(byName)
        .filter(function (name) { return byName[name].length > 1; })
        .map(function (name) {
            return {
                name: name,
                items: byName[name].sort(function (a, b) { return a.franchise.order - b.franchise.order; })
            };
        });
}

/* Featured pick, picks, hidden gems and franchises. tools/build.js uses these too. */
function rtHomeSections() {
    const all = rtBuildMediaIndex();
    const picks = all.filter(function (d) { return d.editorsPick; }).sort(function (a, b) { return a.editorsPick - b.editorsPick; });
    const hiddenGems = all.filter(function (d) { return d.hiddenGem; });
    const franchises = rtFranchises(all);

    let html = '';
    if (picks.length) {
        html += rtBuildFeatured(picks[0]);
        html += rtCardRow('editors-picks', 'More Editor’s Picks', 'The rest of what we’d point you to first.', picks.slice(1, 7));
    }
    html += rtCardRow('hidden-gems', 'Hidden Gems', 'Great work that never got the audience it deserved.', hiddenGems.slice(0, 6));
    if (franchises.length) {
        html += '<section class="rt-section reveal" id="franchise-spotlights">' +
            rtSectionHead('Franchise Spotlights', 'Every entry we’ve covered, in watch order.') +
            '<div class="rt-franchise-grid">' +
                franchises.map(function (f) {
                    return '<div class="rt-franchise-block">' +
                        '<h3 class="rt-franchise-name">' + rtEscapeHtml(f.name) + '</h3>' +
                        '<div class="rt-recommend-grid">' + f.items.map(rtPosterCard).join('') + '</div>' +
                    '</div>';
                }).join('') +
            '</div>' +
        '</section>';
    }

    return html;
}

/* "48 reviews" on the browse tiles */
function rtHomeCount(kind) {
    const COUNTS = { movies: allReviews.length, games: allGames.length, comics: allComics.length, articles: allArticles.length };
    return COUNTS[kind] + (kind === 'articles' ? ' articles' : ' reviews');
}

function rtLatestArticles() {
    return allArticles.slice()
        .sort(function (a, b) { return b.date.localeCompare(a.date); })
        .slice(0, 4)
        .map(function (a) {
            return '<a href="' + a.url + '" class="popular-post-card">' +
                '<img src="' + a.image + '" alt="" width="400" height="225" loading="lazy" decoding="async">' +
                '<span class="rt-eyebrow">' + a.type + '</span>' +
                '<span class="popular-post-title">' + rtEscapeHtml(a.title) + '</span></a>';
        }).join('');
}

document.addEventListener('DOMContentLoaded', function () {
    const mount = document.getElementById('rt-home-dynamic');
    if (!mount) return;
    /* Usually already in the page, from tools/build.js */
    if (!mount.children.length) mount.innerHTML = rtHomeSections();
    rtObserveReveals(mount);

    document.querySelectorAll('[data-count]').forEach(function (el) { el.textContent = rtHomeCount(el.dataset.count); });

    const recent = document.getElementById('recent-posts-grid');
    if (!recent.children.length) recent.innerHTML = rtLatestArticles();
});
