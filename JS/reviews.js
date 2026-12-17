/* Homepage banner: the six newest reviews that have artwork. */
(function () {
    const SECONDS_PER_SLIDE = 10;
    const track = document.getElementById('carousel-track');
    const wrapper = track.parentElement;
    const items = allReviews
        .filter(function (r) { return r.heroEligible !== false; })
        .sort(function (a, b) { return b.date.localeCompare(a.date); })
        .slice(0, 6);

    items.forEach(function (review, i) {
        const title = rtEscapeHtml(review.title);
        const slide = document.createElement('div');
        slide.className = 'carousel-slide';
        slide.innerHTML =
            '<img src="' + review.reviewImage + '" alt="" width="1440" height="810" ' +
                (i === 0 ? 'fetchpriority="high"' : 'loading="lazy"') + ' onerror="rtImgFallback(this)">' +
            '<div class="carousel-slide-overlay">' +
                '<span class="slide-category">Movie Review</span>' +
                '<h3 class="slide-title">' + title + '</h3>' +
                '<p class="slide-desc">' + rtEscapeHtml(review.desc) + '</p>' +
                '<a href="' + review.url + '" class="slide-link" aria-label="Read review of ' + title + '">Read Review &#8594;</a>' +
            '</div>';
        track.appendChild(slide);
    });
    const slides = Array.from(track.children);

    /* Dots, plus a pause button for anyone who does not want it moving. */
    const controls = document.createElement('div');
    controls.className = 'carousel-dots';
    const dots = items.map(function (review, i) {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'carousel-dot';
        dot.setAttribute('aria-label', 'Slide ' + (i + 1) + ': ' + review.title);
        dot.addEventListener('click', function () { goTo(i); });
        controls.appendChild(dot);
        return dot;
    });
    const pauseBtn = document.createElement('button');
    pauseBtn.type = 'button';
    pauseBtn.className = 'carousel-pause';
    controls.prepend(pauseBtn);
    wrapper.appendChild(controls);

    let current = 0;
    let timer;
    let playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;

    function stop() { clearInterval(timer); }
    function start() {
        stop();
        if (playing) timer = setInterval(function () { show(current + 1); }, SECONDS_PER_SLIDE * 1000);
    }
    function show(index) {
        current = (index + items.length) % items.length;
        track.style.transform = 'translateX(-' + current * 100 + '%)';
        slides.forEach(function (s, i) { s.inert = i !== current; });
        dots.forEach(function (d, i) {
            d.classList.toggle('active', i === current);
            if (i === current) d.setAttribute('aria-current', 'true');
            else d.removeAttribute('aria-current');
        });
    }
    function goTo(index) { show(index); start(); }
    function setPlaying(on) {
        playing = on;
        pauseBtn.setAttribute('aria-label', on ? 'Pause the slideshow' : 'Play the slideshow');
        pauseBtn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + (on ? 'M8 6h3v12H8zM14 6h3v12h-3z' : 'M8 5l11 7-11 7z') + '"/></svg>';
        start();
    }

    show(0);
    setPlaying(playing);

    pauseBtn.addEventListener('click', function () { setPlaying(!playing); });
    wrapper.querySelector('.carousel-prev').addEventListener('click', function () { goTo(current - 1); });
    wrapper.querySelector('.carousel-next').addEventListener('click', function () { goTo(current + 1); });
    wrapper.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowLeft') goTo(current - 1);
        if (e.key === 'ArrowRight') goTo(current + 1);
    });

    /* Hold still while someone is reading or using it, or the tab is hidden. */
    wrapper.addEventListener('mouseenter', stop);
    wrapper.addEventListener('mouseleave', start);
    wrapper.addEventListener('focusin', stop);
    wrapper.addEventListener('focusout', function (e) { if (!wrapper.contains(e.relatedTarget)) start(); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else start(); });

    let touchX = 0;
    wrapper.addEventListener('touchstart', function (e) { touchX = e.changedTouches[0].clientX; }, { passive: true });
    wrapper.addEventListener('touchend', function (e) {
        const moved = e.changedTouches[0].clientX - touchX;
        if (Math.abs(moved) > 40) goTo(current + (moved < 0 ? 1 : -1));
    }, { passive: true });
})();
