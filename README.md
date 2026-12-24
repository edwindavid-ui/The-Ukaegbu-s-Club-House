# The Ukaegbu’s Club House

A lightweight, mobile-first children's learning clubhouse. Static HTML, CSS and JavaScript; no build step or visitor-facing AI.

## Run locally
Open `index.html` in a modern browser. For local development, a static server is recommended (`python -m http.server 8000`).

## Content updates
Learning content lives in `content.js` as dated `CONTENT_PACKS`. To add a lesson, append an article object to a pack (or add a new pack with a new version and publication date). Keep the article fields consistent: `id`, `title`, `topic`, `emoji`, `age`, `summary`, `body`, `fact`, `question`, `answer`, `correct`, `source`. Fun facts are in `FUN_FACTS`.

## Progress and privacy
Progress is stored in localStorage on the current browser/device only. No child profile or progress is sent to a server. A reset control is available in the Family Corner.

## Hosting
This is a static site and can be deployed to Cloudflare Pages with the project root as the build directory and no build command. Use the Git integration or upload the folder via the Cloudflare Pages dashboard.
