/* Fills a review listing page. <div id="review-grid" data-feed="movies|games|comics">. Needs rt-cards.js. */
(function () {
    const grid = document.getElementById('review-grid');
    const FEEDS = {
        movies: function () { return allReviews; },
        games: function () { return allGames; },
        comics: function () { return allComics; }
    };
    if (grid.children.length) return; // already in the page, from tools/build.js
    const items = FEEDS[grid.dataset.feed]();
    items.forEach(function (item, i) {
        const rating = item.rating;
        const title = rtEscapeHtml(item.title);
        const card = document.createElement('div');
        card.className = [item.platform, item.publisher].concat(item.categories || []).filter(Boolean).join(' ');
        card.dataset.date = item.date;
        card.dataset.rating = rating;
        card.innerHTML =
            '<a class="cover-link" href="' + item.url + '" tabindex="-1" aria-hidden="true">' +
                '<img loading="' + (i < 8 ? 'eager' : 'lazy') + '" decoding="async" src="' + item.poster + '" alt="" data-title="' + title + '" width="225" height="337" onerror="rtImgFallback(this)">' +
                '<span class="card-stars">' + rtStars(rating) + '</span>' +
            '</a>' +
            '<a href="' + item.url + '" aria-label="' + title + ', ' + rating + ' out of 5 stars">' + title + '</a>';
        grid.appendChild(card);
    });
})();
