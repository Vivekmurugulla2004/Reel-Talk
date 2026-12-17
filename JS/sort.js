/* Sorting and category filters for the review listing pages. */
(function () {
    const grid = document.getElementById('review-grid');
    const select = document.getElementById('sortOrder');
    const counter = document.getElementById('feed-count');
    const tabs = document.querySelector('.filter-tabs');
    const buttons = Array.from(document.querySelectorAll('.filter-btn'));
    const cards = Array.from(grid.children);

    /* Filter button value -> class on the card, where the two differ. */
    const FILTER_CLASS = { playstation: 'sony' };

    function title(card) {
        return card.lastElementChild.textContent
            .replace(/\s*\(\d{4}\)\s*$/, '').trim().toLowerCase().replace(/^(the|a|an)\s+/, '');
    }
    function year(card) { return (card.lastElementChild.textContent.match(/\((\d{4})\)\s*$/) || [])[1] || ''; }
    function byTitle(a, b) { return title(a).localeCompare(title(b)); }
    const COMPARE = {
        az: byTitle,
        za: function (a, b) { return byTitle(b, a); },
        newest: function (a, b) { return b.dataset.date.localeCompare(a.dataset.date) || byTitle(a, b); },
        rating: function (a, b) { return b.dataset.rating - a.dataset.rating || byTitle(a, b); },
        release: function (a, b) { return year(b).localeCompare(year(a)) || byTitle(a, b); }
    };
    function matches(card, filter) {
        return filter === 'all' || card.classList.contains(FILTER_CLASS[filter] || filter);
    }

    /* Hide categories with nothing in them, and the whole row if it would not narrow anything. */
    const useful = buttons.filter(function (btn) {
        const count = cards.filter(function (card) { return matches(card, btn.dataset.filter); }).length;
        btn.hidden = count === 0;
        return count > 0 && count < cards.length;
    });
    if (tabs && !useful.length) tabs.hidden = true;

    let filter = 'all';
    function apply() {
        grid.append.apply(grid, cards.slice().sort(COMPARE[select.value]));
        let shown = 0;
        cards.forEach(function (card) {
            card.hidden = !matches(card, filter);
            if (!card.hidden) shown++;
        });
        buttons.forEach(function (b) {
            b.classList.toggle('active', b.dataset.filter === filter);
            b.setAttribute('aria-pressed', b.dataset.filter === filter);
        });
        counter.textContent = shown + (shown === 1 ? ' review' : ' reviews');
    }

    /* The choice lives in the address, so Back and shared links keep it. */
    function remember() {
        const q = new URLSearchParams();
        if (select.value !== 'az') q.set('sort', select.value);
        if (filter !== 'all') q.set('filter', filter);
        history.replaceState(null, '', location.pathname + (q.size ? '?' + q : ''));
    }
    const q = new URLSearchParams(location.search);
    select.value = COMPARE[q.get('sort')] ? q.get('sort') : 'az';
    if (useful.some(function (b) { return b.dataset.filter === q.get('filter'); })) filter = q.get('filter');
    apply();

    select.addEventListener('change', function () { apply(); remember(); });
    buttons.forEach(function (btn) {
        btn.addEventListener('click', function () { filter = btn.dataset.filter; apply(); remember(); });
    });
})();
