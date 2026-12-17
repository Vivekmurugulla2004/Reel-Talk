/* Extras for article pages: posters and review links in rankings, "More Articles", and structured data. */
(function () {
    const slug = location.pathname.split('/').pop().replace(/\.html?$/, '');
    const article = allArticles.find(function (a) { return a.url === 'Articles/' + slug + '.html'; });
    if (!article) return;

    /* Rankings: link each film to its review if there is one, and fill in missing posters. */
    const entries = Array.from(document.querySelectorAll('.rank-entry'));
    if (entries.length && typeof allReviews !== 'undefined') {
        const key = function (t) { return t.toLowerCase().replace(/ v\. /, ' v ').replace(/[^a-z0-9]/g, ''); };
        const reviews = {};
        allReviews.forEach(function (r) { reviews[key(r.title)] = r; });
        const showPosters = entries.some(function (e) { return e.querySelector('.rank-poster img'); });
        entries.forEach(function (entry) {
            const h2 = entry.querySelector('h2');
            const title = h2.textContent.trim();
            const review = reviews[key(title)];
            const box = entry.querySelector('.rank-poster');
            if (review && !h2.querySelector('a')) h2.innerHTML = '<a href="../' + review.url + '">' + rtEscapeHtml(title) + '</a>';
            if (!showPosters) { box.remove(); entry.classList.add('no-poster'); return; }
            if (box.querySelector('img')) return;
            const img = document.createElement('img');
            img.alt = title + ' poster';
            img.width = 100;
            img.height = 150;
            img.loading = 'lazy';
            box.appendChild(img);
            if (review) {
                img.onerror = function () { rtImgFallback(img); };
                img.src = '../' + review.poster;
            } else {
                rtImgFallback(img);
            }
        });
    }

    /* Three more articles, same kind first, newest first. */
    const more = allArticles
        .filter(function (a) { return a !== article; })
        .sort(function (a, b) { return (b.type === article.type) - (a.type === article.type) || b.date.localeCompare(a.date); })
        .slice(0, 3);
    document.querySelector('main').insertAdjacentHTML('beforeend',
        '<div class="rt-share-row"></div><section class="more-articles"><h2 class="section-heading">More Articles</h2><div class="more-articles-grid">' +
        more.map(function (a) {
            return '<a href="../' + a.url + '" class="popular-post-card">' +
                '<img src="../' + a.image + '" alt="" width="400" height="225" loading="lazy" decoding="async">' +
                '<span class="rt-eyebrow">' + a.type + '</span>' +
                '<span class="popular-post-title">' + rtEscapeHtml(a.title) + '</span></a>';
        }).join('') + '</div></section>');

    const ld = document.createElement('script');
    ld.type = 'application/ld+json';
    ld.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: article.title,
        datePublished: article.date,
        image: 'https://reeltalkhub.com/' + encodeURI(article.image),
        author: { '@type': 'Organization', name: 'Reel Talk' },
        publisher: { '@type': 'Organization', name: 'Reel Talk' }
    });
    document.head.appendChild(ld);
})();
