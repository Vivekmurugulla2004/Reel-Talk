# Reel Talk

The site at [reeltalkhub.com](https://reeltalkhub.com). Plain HTML, CSS and JavaScript on GitHub Pages: no framework, nothing to install.

## Add a review

1. Copy a page of the same kind from `Reviews/`, `Games/` or `Comic/`, rename it, and change the title, description, text, rating, date and `data-imdbid` (the `tt...` number in the film's IMDb address).
2. Add an entry to `JS/reviews-data.js`, `JS/games-data.js` or `JS/comics-data.js`. The homepage, listing pages, search, Random and "More Reviews" all read from these files.
3. Add a poster and a header image at the paths in that entry: posters about 450px wide, headers about 1600px wide, `.webp` or `.jpg`, each under 600 KB.
4. Run `node tools/build.js`.

For a movie, also add where it is streaming to `JS/streaming-data.js`.

Movie entries take a list of `categories` for the filter buttons: `superhero`, `scifi`, `drama`, `comedy`, `animation`, `international`. `editorsPick` is the position on the homepage (1 is the big one); leave it out for everything else. The `genre` should match the one on the page.

## Add an article

Copy a page in `Articles/`, add it to `JS/articles-data.js`, then run `node tools/build.js`.

## What the build script does

It updates `sitemap.xml`, `feed.xml`, share images, the homepage banner and `app/content.json`, then lists missing images, broken links, and pages whose rating, date or genre does not match the data. It is safe to run at any time.

## The iPhone app

The app reads `app/content.json`, which holds every review and article. The build script writes it, so publishing is the same for both: run the script, then commit and push everything it changed. The app picks it up the next time it is opened, up to about ten minutes after the site updates.

If the script finds a problem, it leaves `app/content.json` as it was. Fix the problem and run it again.

Keep the layout of review and article pages the same as the existing ones, because the script reads the text from them. Renaming a page makes the app treat it as a new review, so anyone who saved it loses the bookmark.

`privacy.html` and `support.html` are required by the App Store. Do not remove or rename them.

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
| Content for the app | `tools/app-content.js` writes `app/content.json` |
