# Deploying Baseline

The app is static files plus a dependency-free Node server, so almost anything
that runs Node will host it. You need it on a real HTTPS URL for two reasons:
iOS only allows **Add to Home Screen** to install a proper web app over HTTPS,
and service workers do not register on plain HTTP (except on `localhost`).

## Render (free tier)

`render.yaml` is already set up.

1. Push this folder to a GitHub repo.
2. Go to [render.com](https://render.com) → **New** → **Blueprint**.
3. Point it at the repo. Render reads `render.yaml` and needs no further config.
4. Deploy. You get a URL like `https://baseline.onrender.com`.

The free tier sleeps after inactivity, so the first load after a gap takes
20–50 seconds. Every load after that is instant, and once the service worker has
installed the app opens offline anyway.

## Docker

```bash
docker build -t baseline .
docker run -p 5600:5600 baseline
```

## Anything with a Procfile

`Procfile` is included, so Heroku-style platforms work with no changes. The
server reads `PORT` from the environment and falls back to 5600.

## Installing on your iPhone

Once it is live on HTTPS:

1. Open the URL in **Safari** (not Chrome — only Safari can install to the home
   screen on iOS).
2. Tap **Share**, scroll down, tap **Add to Home Screen**.
3. It installs as **Baseline** with the Greek profile icon and opens fullscreen
   with no browser chrome.

## After you deploy an update

Nothing to do. The service worker is network-first for code, so a reload picks
up the new version. If you ever change caching strategy, bump `CACHE` in
`public/sw.js` — the old cache is deleted on activate.

## A caution about the data

All tracked data lives in `localStorage` on whichever device you used, which
means installing on your phone gives you a **separate, empty copy** — it does not
inherit anything from your laptop.

Move it with **Export** on the Progress tab of the old device and **Restore** on
the new one. Do an export before clearing browser data, reinstalling, or
switching phones; there is no server-side copy to fall back on.
