# Reel Talk

The site at [reeltalkhub.com](https://reeltalkhub.com). Plain HTML, CSS and JavaScript on GitHub Pages: no framework, nothing to install.

## Add a review

1. Copy a page of the same kind from `Reviews/`, `Games/` or `Comic/`, rename it, and change the title, description, text, rating, date and `data-imdbid` (the `tt...` number in the film's IMDb address).
2. Add an entry to `JS/reviews-data.js`, `JS/games-data.js` or `JS/comics-data.js`. The homepage, listing pages, search, Random and "More Reviews" all read from these files.
3. Add a poster and a header image at the paths in that entry: posters about 450px wide, headers about 1280px wide, `.webp` or `.jpg`.
4. Run `node tools/build.js`.

For a movie, also add where it is streaming to `JS/streaming-data.js`.

Movie entries take a list of `categories` for the filter buttons: `superhero`, `scifi`, `drama`, `comedy`, `animation`, `international`. `editorsPick` is the position on the homepage (1 is the big one); leave it out for everything else. The `genre` should match the one on the page.

## Add an article

Copy a page in `Articles/`, add it to `JS/articles-data.js`, then run `node tools/build.js`.

## What the build script does

It updates `sitemap.xml`, `feed.xml`, share images and the homepage banner, then lists missing images, broken links, and pages whose rating, date or genre does not match the data. It is safe to run at any time.

## See it on your computer

Run `python3 -m http.server` in this folder and open http://localhost:8000.

## Where things are

| What | Where |
| --- | --- |
| Colours, fonts, spacing | top of `CSS/components.css` |
| Header, homepage, listings, footer | `CSS/style.css` |
| Header, search, theme, share button, footer | `JS/nav.js` |
| Helpers used by every script | `JS/shared.js` |
| Homepage sections | `JS/home-render.js`, `JS/reviews.js` (banner) |
| IMDb details | `JS/omdb.js` |
| Where to Watch | `JS/streaming-data.js` |
