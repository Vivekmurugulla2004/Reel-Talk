/* Shared helpers for review cards: used by the homepage and the review listing pages. */

/* 4.5 -> "★★★★½" */
function rtStars(rating) {
    return '★'.repeat(Math.floor(rating)) + (rating % 1 ? '½' : '');
}

function rtBuildMediaIndex() {
    function label(items, mediaLabel) {
        return items.map(function (d) { return Object.assign({ mediaLabel: mediaLabel }, d); });
    }
    return [].concat(label(allReviews, 'Movie'), label(allComics, 'Comic'), label(allGames, 'Game'));
}

function rtPosterCard(item) {
    const rating = item.rating;
    return '<a href="' + item.url + '" class="rt-poster-card">' +
        '<div class="rt-poster rt-card">' +
            '<img src="' + item.poster + '" alt="" data-title="' + rtEscapeHtml(item.title) + '" loading="lazy" width="225" height="337" onerror="rtImgFallback(this)">' +
            '<span class="rt-poster-score" role="img" aria-label="' + rating + ' out of 5 stars">★ ' + rating + '</span>' +
        '</div>' +
        '<span class="rt-poster-type">' + item.mediaLabel + '</span>' +
        '<span class="rt-poster-title">' + rtEscapeHtml(item.title) + '</span>' +
    '</a>';
}

function rtSectionHead(heading, sub) {
    return '<div class="rt-section-head">' +
        '<h2>' + rtEscapeHtml(heading) + '</h2>' +
        (sub ? '<p class="rt-section-sub">' + rtEscapeHtml(sub) + '</p>' : '') +
    '</div>';
}

function rtCardRow(id, heading, sub, items) {
    if (!items.length) return '';
    return '<section class="rt-section reveal" id="' + id + '">' +
        rtSectionHead(heading, sub) +
        '<div class="rt-recommend-grid">' + items.map(rtPosterCard).join('') + '</div>' +
    '</section>';
}

function rtObserveReveals(root) {
    const targets = root.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('is-visible');
                io.unobserve(entry.target);
            });
        }, { threshold: 0.1 });
        targets.forEach(function (el) { io.observe(el); });
    } else {
        targets.forEach(function (el) { el.classList.add('is-visible'); });
    }
    rtSetupRailFades(root);
}

/* Fades the right edge of a poster row while there is more to scroll to. */
function rtSetupRailFades(root) {
    root.querySelectorAll('.rt-recommend-grid').forEach(function (rail) {
        function update() {
            const atEnd = Math.ceil(rail.scrollLeft + rail.clientWidth) >= rail.scrollWidth - 1;
            rail.classList.toggle('has-more', rail.scrollWidth > rail.clientWidth + 4 && !atEnd);
        }
        update();
        rail.addEventListener('scroll', update, { passive: true });
        window.addEventListener('resize', update, { passive: true });
    });
}
