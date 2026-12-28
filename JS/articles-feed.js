/* Fills the Articles page and runs its filter buttons. */
(function () {
    const feed = document.getElementById('articles-feed');
    const buttons = Array.from(document.querySelectorAll('.filter-btn'));
    const articles = allArticles.slice().sort(function (a, b) { return b.date.localeCompare(a.date); });

    function longDate(iso) {
        return new Date(iso + 'T12:00:00').toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    }
    // Usually already in the page, from tools/build.js
    if (!feed.children.length) feed.innerHTML = articles.map(function (a, i) {
        return '<a href="' + a.url + '" class="post-card" data-type="' + a.type + '">' +
            '<div class="post-card-img-wrap">' +
                '<img src="' + a.image + '" alt="" width="600" height="338" decoding="async" loading="' + (i < 3 ? 'eager' : 'lazy') + '">' +
            '</div>' +
            '<div class="post-card-body">' +
                '<span class="post-tag">' + a.type + '</span>' +
                '<h2 class="post-title">' + a.title + '</h2>' +
                '<span class="post-date">' + longDate(a.date) + '</span>' +
            '</div></a>';
    }).join('');

    function filter(type) {
        if (!buttons.some(function (b) { return b.dataset.filter === type; })) type = 'all';
        buttons.forEach(function (b) {
            b.classList.toggle('active', b.dataset.filter === type);
            b.setAttribute('aria-pressed', b.dataset.filter === type);
        });
        Array.from(feed.children).forEach(function (card) { card.hidden = type !== 'all' && card.dataset.type !== type; });
    }
    buttons.forEach(function (b) {
        b.addEventListener('click', function () {
            filter(b.dataset.filter);
            history.replaceState(null, '', b.dataset.filter === 'all' ? location.pathname : '?filter=' + b.dataset.filter);
        });
    });
    /* The choice lives in the address, so Back and shared links keep it. */
    filter(new URLSearchParams(location.search).get('filter') || 'all');
})();
