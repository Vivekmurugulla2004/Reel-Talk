/* Helpers used across the site. Loads before every other script. */

function rtEscapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
}

/* If an image is missing: posters become a title card, wide pictures a plain film-reel banner. */
function rtImgFallback(img) {
    if (img.dataset.rtFallback) return;
    img.dataset.rtFallback = '1';

    const wide = Number(img.getAttribute('width')) > Number(img.getAttribute('height'));
    const w = wide ? 890 : 220;
    const h = wide ? 500 : 330;
    const size = 21;
    const perLine = 15;

    const title = ((img.dataset.title || img.alt) || 'Reel Talk').replace(/\s*\(\d{4}\)/, '').replace(/\s+(poster|cover|review image)$/i, '');
    const lines = [''];
    title.split(' ').forEach(function (word) {
        const last = lines[lines.length - 1];
        if (last && (last + ' ' + word).length > perLine) lines.push(word);
        else lines[lines.length - 1] = (last + ' ' + word).trim();
    });

    const lineHeight = size * 1.25;
    const top = h / 2 - ((lines.length - 1) * lineHeight) / 2;
    const reel = '<g fill="none" stroke="#cf9fff" stroke-opacity=".28" stroke-width="5" transform="translate(445 250)"><circle r="92"/><circle r="12"/>' +
        [0, 72, 144, 216, 288].map(function (a) { return '<circle cy="-54" r="21" transform="rotate(' + a + ')"/>'; }).join('') + '</g>';
    const text = wide ? reel : lines.map(function (line, i) {
        return '<text x="' + w / 2 + '" y="' + (top + i * lineHeight) + '" dominant-baseline="middle" text-anchor="middle" fill="#f0e6ff" font-family="Georgia,serif" font-weight="700" font-size="' + size + '">' + rtEscapeHtml(line) + '</text>';
    }).join('');

    img.src = 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '">' +
            '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4a2080"/><stop offset="1" stop-color="#1a0a2e"/></linearGradient></defs>' +
            '<rect width="100%" height="100%" fill="url(#g)"/>' + text +
        '</svg>'
    );
}

/* Catch images that failed before this file had loaded. */
document.querySelectorAll('img[onerror]').forEach(function (img) {
    if (img.complete && img.getAttribute('src') && !img.naturalWidth) rtImgFallback(img);
});
