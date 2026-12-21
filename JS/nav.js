/*
 * Runs on every page: navigation, search, random review, light/dark theme,
 * back-to-top button and footer.
 */
(function () {
    const nav = document.querySelector('.subheader');
    const path = location.pathname;
    /* "" on top-level pages, "../" inside folders, "/" on the 404 page */
    const root = nav.querySelector('a[href$="index.html"]').getAttribute('href').replace('index.html', '');

    function icon(paths) {
        return '<svg viewBox="0 0 24 24" aria-hidden="true">' + paths + '</svg>';
    }
    function button(cls, label, html) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = cls;
        b.setAttribute('aria-label', label);
        b.title = label;
        b.innerHTML = html;
        return b;
    }
    /* ---------- Skip link and current section ---------- */
    const main = document.querySelector('main');
    if (main) {
        main.id = main.id || 'main-content';
        const skip = document.createElement('a');
        skip.href = '#' + main.id;
        skip.className = 'skip-link';
        skip.textContent = 'Skip to main content';
        document.body.prepend(skip);
    }
    const FOLDER = { 'reviews.html': '/Reviews/', 'games.html': '/Games/', 'comics.html': '/Comic/', 'articles.html': '/Articles/' };
    nav.querySelectorAll('.nav-links a').forEach(function (a) {
        const page = a.getAttribute('href').split('/').pop();
        if (path.endsWith('/' + page) || (page === 'index.html' && path.endsWith('/')) || (FOLDER[page] && path.includes(FOLDER[page]))) {
            a.classList.add('active');
            a.setAttribute('aria-current', 'page');
        }
    });

    /* ---------- Search index: data files are only fetched when someone searches or hits Random ---------- */
    const SOURCES = [
        { file: 'reviews-data.js', get: function () { return typeof allReviews !== 'undefined' && allReviews; }, type: 'Movie' },
        { file: 'comics-data.js', get: function () { return typeof allComics !== 'undefined' && allComics; }, type: 'Comic' },
        { file: 'games-data.js', get: function () { return typeof allGames !== 'undefined' && allGames; }, type: 'Game' },
        { file: 'articles-data.js', get: function () { return typeof allArticles !== 'undefined' && allArticles; }, type: 'Article' }
    ];
    /* "Spiderman" should find "Spider-Man": compare letters and numbers only */
    function plain(s) { return s.toLowerCase().normalize('NFD').replace(/[^a-z0-9 ]/g, ''); }
    let indexPromise;
    function loadIndex() {
        if (indexPromise) return indexPromise;
        indexPromise = Promise.all(SOURCES.map(function (src) {
            if (src.get()) return;
            return new Promise(function (resolve, reject) {
                const s = document.createElement('script');
                s.src = root + 'JS/' + src.file;
                s.onload = resolve;
                s.onerror = reject;
                document.head.appendChild(s);
            });
        })).then(function () {
            return [].concat.apply([], SOURCES.map(function (src) {
                return src.get().map(function (d) {
                    return { title: d.title, url: d.url, type: d.type === 'Ranking' ? 'Ranking' : src.type, key: plain(d.title + ' ' + (d.genre || '') + ' ' + src.type) };
                });
            }));
        });
        indexPromise.catch(function () { indexPromise = null; });
        return indexPromise;
    }

    /* ---------- Random review ---------- */
    const randomBtn = button('nav-icon rt-random', 'Random review',
        icon('<path d="M3 7h3.5c4.5 0 6.5 10 11 10H21M3 17h3.5c1.6 0 2.9-1.3 4-3M13.5 10c1.1-1.7 2.4-3 4-3H21M18 4l3 3-3 3M18 14l3 3-3 3"/>') + '<span>Random</span>');
    randomBtn.addEventListener('click', function () {
        loadIndex().then(function (index) {
            const choices = index.filter(function (it) {
                return ['Movie', 'Comic', 'Game'].includes(it.type) && !path.endsWith('/' + it.url);
            });
            location.href = root + encodeURI(choices[Math.floor(Math.random() * choices.length)].url);
        });
    });

    /* ---------- Search ---------- */
    const POPULAR = ['The Dark Knight', 'Watchmen', 'Hades', 'Parasite', 'Baahubali'];
    const search = document.createElement('div');
    search.className = 'rt-search';
    search.innerHTML =
        '<button type="button" class="nav-icon rt-search-toggle" aria-label="Search" title="Search" aria-expanded="false" aria-controls="rt-search-panel">' +
            icon('<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>') + '</button>' +
        '<div class="rt-search-panel" id="rt-search-panel" hidden>' +
            '<input type="search" class="rt-search-input" placeholder="Search reviews and articles…" aria-label="Search Reel Talk" role="combobox" aria-expanded="false" aria-autocomplete="list" aria-controls="rt-search-results" autocomplete="off">' +
            '<div class="rt-search-results" id="rt-search-results" role="listbox"></div>' +
        '</div>';
    const toggle = search.querySelector('.rt-search-toggle');
    const panel = search.querySelector('.rt-search-panel');
    const input = search.querySelector('.rt-search-input');
    const results = search.querySelector('.rt-search-results');
    let activeIndex = -1;

    function options() { return results.querySelectorAll('.rt-search-result'); }
    function setActive(i) {
        const opts = options();
        opts.forEach(function (o) { o.classList.remove('is-active'); });
        activeIndex = i;
        if (opts[i]) {
            opts[i].classList.add('is-active');
            opts[i].scrollIntoView({ block: 'nearest' });
            input.setAttribute('aria-activedescendant', opts[i].id);
        } else {
            input.removeAttribute('aria-activedescendant');
        }
    }
    function show(items, heading) {
        setActive(-1);
        if (!items.length) {
            results.innerHTML = '<p class="rt-search-empty">No matches. Try another title.</p>';
            return;
        }
        results.innerHTML = (heading ? '<p class="rt-search-heading">' + heading + '</p>' : '') +
            items.map(function (it, i) {
                return '<a class="rt-search-result" id="rt-search-opt-' + i + '" role="option" href="' + root + encodeURI(it.url) + '">' +
                    (it.type ? '<span class="rt-search-result-type">' + rtEscapeHtml(it.type) + '</span>' : '') +
                    rtEscapeHtml(it.title) + '</a>';
            }).join('');
    }
    function update() {
        loadIndex().then(function (index) {
            const words = plain(input.value).split(' ').filter(Boolean);
            if (words.length) {
                show(index.filter(function (it) {
                    const joined = it.key.replace(/ /g, '');
                    return words.every(function (w) { return joined.includes(w); });
                }).slice(0, 20));
                return;
            }
            let recent = [];
            try { recent = JSON.parse(localStorage.getItem('rt_recently_viewed') || '[]'); } catch (e) { /* storage unavailable */ }
            /* Skip pages that no longer exist */
            recent = recent.map(function (r) { return index.find(function (it) { return it.url === r.url; }); }).filter(Boolean);
            if (recent.length) show(recent.slice(0, 5), 'Recently viewed');
            else show(POPULAR.map(function (t) { return index.find(function (it) { return it.title.includes(t); }); }).filter(Boolean), 'Popular');
        }).catch(function () {
            results.innerHTML = '<p class="rt-search-empty">Search could not load. Please try again.</p>';
        });
    }
    function setSearch(open, focusToggle) {
        panel.hidden = !open;
        toggle.setAttribute('aria-expanded', open);
        input.setAttribute('aria-expanded', open);
        if (open) { setMenu(false); update(); input.focus(); }
        else if (focusToggle) toggle.focus();
    }
    toggle.addEventListener('click', function () { setSearch(panel.hidden); });
    input.addEventListener('input', update);
    input.addEventListener('keydown', function (e) {
        const opts = options();
        if (!opts.length) return;
        if (e.key === 'ArrowDown') { e.preventDefault(); setActive((activeIndex + 1) % opts.length); }
        if (e.key === 'ArrowUp') { e.preventDefault(); setActive(activeIndex > 0 ? activeIndex - 1 : opts.length - 1); }
        if (e.key === 'Enter') { e.preventDefault(); location.href = opts[Math.max(activeIndex, 0)].href; }
    });

    /* ---------- Theme ---------- */
    const html = document.documentElement;
    const themeBtn = button('nav-icon theme-toggle', 'Switch between light and dark',
        '<span class="icon-moon">' + icon('<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.500 10.500z"/>') + '</span>' +
        '<span class="icon-sun">' + icon('<circle cx="12" cy="12" r="4"/><path d="M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400"/>') + '</span>');
    themeBtn.addEventListener('click', function () {
        const dark = html.getAttribute('data-theme') !== 'dark';
        if (dark) html.setAttribute('data-theme', 'dark');
        else html.removeAttribute('data-theme');
        try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch (e) { /* storage unavailable */ }
    });

    /* ---------- Phone menu ---------- */
    const menuBtn = button('nav-icon nav-toggle', 'Menu', '<span></span><span></span><span></span>');
    function setMenu(open) {
        nav.classList.toggle('nav-open', open);
        menuBtn.setAttribute('aria-expanded', open);
        document.documentElement.classList.toggle('menu-open', open);
    }
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.addEventListener('click', function () {
        setSearch(false);
        setMenu(!nav.classList.contains('nav-open'));
    });

    /* Swiping the menu back towards the edge closes it */
    const links = nav.querySelector('.nav-links');
    let swipeX = 0;
    links.addEventListener('touchstart', function (e) { swipeX = e.changedTouches[0].clientX; }, { passive: true });
    links.addEventListener('touchend', function (e) { if (e.changedTouches[0].clientX - swipeX > 50) setMenu(false); }, { passive: true });

    nav.append(randomBtn, search, themeBtn, menuBtn);

    document.addEventListener('click', function (e) {
        if (!search.contains(e.target)) setSearch(false);
        if (!nav.contains(e.target) || e.target === nav) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
            if (!panel.hidden) setSearch(false, true);
            if (nav.classList.contains('nav-open')) { setMenu(false); menuBtn.focus(); }
        }
        /* "/" opens search from anywhere, unless the visitor is typing */
        if (e.key === '/' && !e.metaKey && !e.ctrlKey && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)) {
            e.preventDefault();
            setSearch(true);
        }
    });

    /* ---------- Back to top ---------- */
    const topBtn = button('back-to-top', 'Back to top', icon('<path d="M12 19V5M6 11l6-6 6 6"/>'));
    topBtn.addEventListener('click', function () { scrollTo({ top: 0, behavior: 'smooth' }); });
    addEventListener('scroll', function () { topBtn.classList.toggle('visible', scrollY > 600); }, { passive: true });
    document.body.appendChild(topBtn);

    /* ---------- Share button, at the end of reviews and articles ---------- */
    const shareRow = document.querySelector('.rt-share-row');
    if (shareRow) {
        const share = button('rt-share', 'Share this page',
            icon('<path d="M12 15V4M8 7.500L12 3.500l4 4M5 12v7a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-7"/>') + '<span role="status">Share</span>');
        share.removeAttribute('aria-label');
        share.addEventListener('click', function () {
            const text = share.querySelector('span');
            const url = (document.querySelector('link[rel="canonical"]') || location).href;
            if (navigator.share) {
                navigator.share({ title: document.title, url: url }).catch(function () { /* closed without sharing */ });
                return;
            }
            navigator.clipboard.writeText(url)
                .then(function () { text.textContent = 'Link copied'; }, function () { text.textContent = 'Could not copy'; })
                .then(function () { setTimeout(function () { text.textContent = 'Share'; }, 2000); });
        });
        shareRow.appendChild(share);
    }

    /* ---------- Newsletter and footer ---------- */
    const footer = document.getElementById('rt-footer-mount');
    if (footer) {
        footer.outerHTML =
            '<section class="newsletter-section" id="newsletter" aria-labelledby="newsletter-heading"><div class="newsletter-inner">' +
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
    }

    /* ---------- Fetch a page as soon as its link is hovered or pressed, so it opens almost instantly ---------- */
    if (HTMLScriptElement.supports && HTMLScriptElement.supports('speculationrules')) {
        const rules = document.createElement('script');
        rules.type = 'speculationrules';
        rules.textContent = JSON.stringify({ prefetch: [{ where: { href_matches: '/*' }, eagerness: 'moderate' }] });
        document.head.appendChild(rules);
    }
})();
