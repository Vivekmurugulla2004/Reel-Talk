const OMDB_API_KEY = 'cbf175fb';
const PLATFORMS = {
    netflix:   { name: 'Netflix', img: '../Images/Streaming Logos/netflix.webp', size: [420, 113] },
    prime:     { name: 'Prime Video', img: '../Images/Streaming Logos/prime video.webp', size: [420, 129] },
    disney:    { name: 'Disney+', img: '../Images/Streaming Logos/disney plus.webp', size: [240, 130] },
    max:       { name: 'HBO Max', img: '../Images/Streaming Logos/hbo max.webp', size: [240, 178] },
    hulu:      { name: 'Hulu', img: '../Images/Streaming Logos/hulu logo.webp', size: [420, 141] },
    appletv:   { name: 'Apple TV', img: '../Images/Streaming Logos/apple tv.webp', size: [420, 157] },
    paramount: { name: 'Paramount+' },
    peacock:   { name: 'Peacock' },
    starz:     { name: 'Starz' },
    criterion: { name: 'Criterion Channel' },
    pluto:     { name: 'Pluto TV', note: 'Free with ads' },
    xumo:      { name: 'Xumo Play', note: 'Free with ads' },
    roku:      { name: 'Roku Channel', note: 'Free with ads' },
    kanopy:    { name: 'Kanopy', note: 'Library card' },
    hoopla:    { name: 'Hoopla', note: 'Library card' },
};
/* Film details go under the review: the writing comes first, and nothing above it moves when they arrive. */
document.addEventListener('DOMContentLoaded', async function () {
    const article = document.querySelector('.movie-review');
    if (!article) return;
    const imdbId = article.dataset.imdbid;
    if (imdbId) {
        const data = await loadDetails(imdbId);
        if (data) article.insertAdjacentHTML('beforeend', detailsHtml(data));
 }
    insertWhereToWatch(article);
});

/* Scores barely change, so each film is only looked up once a week per visitor. */
async function loadDetails(imdbId) {
    const KEY = 'rt_omdb_' + imdbId;
    const WEEK = 7 * 24 * 60 * 60 * 1000;
    try {
        const saved = JSON.parse(localStorage.getItem(KEY));
        if (saved && Date.now() - saved.at < WEEK) return saved.data;
 } catch (e) { /* storage unavailable */ }
    try {
        const res = await fetch('https://www.omdbapi.com/?i=' + imdbId + '&apikey=' + OMDB_API_KEY);
        if (!res.ok) return null;
        const full = await res.json();
        if (full.Response === 'False') return null;
        const data = { Title: full.Title, Year: full.Year, imdbID: full.imdbID, imdbRating: full.imdbRating, Ratings: full.Ratings, Director: full.Director, Actors: full.Actors };
        try { localStorage.setItem(KEY, JSON.stringify({ at: Date.now(), data: data })); } catch (e) { /* storage unavailable */ }
        return data;
 } catch (e) {
        return null;
 }
}

/* Reads JS/streaming-data.js. Films with no entry there show nothing. */
function insertWhereToWatch(article) {
    const film = streaming[location.pathname.split('/').pop().replace(/\.html?$/, '')];
    if (!film) return;
    const buttons = Object.keys(film.on).filter(function (key) { return PLATFORMS[key]; }).map(function (key) {
        const p = PLATFORMS[key];
        const label = p.img
            ? '<img src="' + p.img + '" alt="" width="' + p.size[0] + '" height="' + p.size[1] + '" loading="lazy" class="wtw-logo">'
            : '<span>' + p.name + (p.note ? '<small>' + p.note + '</small>' : '') + '</span>';
        return '<a href="' + film.on[key] + '" target="_blank" rel="noopener" class="wtw-btn ' + key + '"' +
            (p.img ? ' aria-label="Watch on ' + p.name + '"' : '') + '>' + label + '</a>';
    }).join('');
    const none = film.rent ? 'Not on a streaming service yet, but you can rent or buy it.' : 'Not available to stream or rent yet.';
    const month = new Date(streamingChecked + 'T12:00:00').toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
    article.insertAdjacentHTML('beforeend',
        '<div class="where-to-watch"><p class="wtw-label">Where to Watch</p>' +
            (buttons ? '<div class="wtw-links">' + buttons + '</div>' : '<p class="omdb-meta">' + none + '</p>') +
            '<p class="wtw-note">US services, checked ' + month + '. <a href="https://www.justwatch.com/us/movie/' + film.justwatch + '" target="_blank" rel="noopener">See all options on JustWatch</a></p>' +
        '</div>');
}
function detailsHtml(data) {
    const imdb     = data.imdbRating !== 'N/A' ? data.imdbRating : null;
    const rt       = data.Ratings?.find(r => r.Source === 'Rotten Tomatoes')?.Value ?? null;
    const meta     = data.Ratings?.find(r => r.Source === 'Metacritic')?.Value?.replace('/100', '') ?? null;
    const director = data.Director !== 'N/A' ? data.Director : null;
    const cast     = data.Actors   !== 'N/A' ? data.Actors   : null;
    const imdbLink    = 'https://www.imdb.com/title/' + data.imdbID + '/';
    const trailerLink = 'https://www.youtube.com/results?search_query=' + encodeURIComponent(data.Title + ' ' + data.Year + ' official trailer');
    const badges = [
        imdb  ? '<a href="' + imdbLink + '" target="_blank" rel="noopener" class="rating-badge imdb">IMDb ' + imdb + '</a>' : '',
        rt    ? '<span class="rating-badge rt">Rotten Tomatoes ' + rt + '</span>' : '',
        meta  ? '<span class="rating-badge meta">Metacritic ' + meta + '</span>' : ''
    ].filter(Boolean).join('');
    return '<div class="omdb-info"><p class="wtw-label">Film Details</p>' +
        (badges ? '<div class="omdb-ratings">' + badges + '</div>' : '') +
        (director ? '<p class="omdb-meta"><strong>Director:</strong> ' + director + '</p>' : '') +
        (cast ? '<p class="omdb-meta"><strong>Cast:</strong> ' + cast + '</p>' : '') +
        '<a href="' + trailerLink + '" target="_blank" rel="noopener" class="trailer-btn">Watch Trailer on YouTube</a></div>';
}
