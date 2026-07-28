# Baseline

A 12-week protocol tracker for facial leanness, posture and nasal breathing.
Installable PWA, no dependencies, no database — everything you log stays in your
browser's `localStorage` and is never uploaded anywhere.

Vanilla Node HTTP server serving a static frontend on port **5600**.

## Run it

```bash
node server.js
```

Then open http://localhost:5600.

There is no build step and nothing to install — `package.json` has no
dependencies.

## What's in it

| Tab | What it does |
| --- | --- |
| **Today** | Six daily tasks, posture check-in, control pause test, weigh-in, streak, and a focus note that changes each week |
| **Train** | Six myofunctional exercises with timers and diagrams |
| **Progress** | Weight trend with a 7-day rolling average, posture ratio, control pause trend, consistency grid, JSON export/restore |
| **Photos** | Monthly photo timeline, side-by-side comparison, and the profile measurement tool |
| **Plan** | Sleep screening, appointments checklist, and the full protocol reference |

### Profile measurement

Tap ten landmarks on a side-profile photo and it computes five angles against
published norms: cervicomental, mandibular plane, gonial, facial convexity, and
chin position relative to a vertical dropped from the brow.

The Frankfort horizontal is taken as `tragion → orbitale` — in that order, so
the unit vector points *forward*. This is what makes the chin sign correct and
makes the result identical whether the subject faces left or right.

This measures soft tissue from a photograph. It cannot give you SNA, SNB or ANB
— those need a lateral cephalogram. Head tilt is the dominant error source:
about 10° of chin lift moves the cervicomental angle by roughly the same amount,
which is why the Photos tab leads with a head-level reference.

## Data

Everything lives in `localStorage` under `baseline.v2`. That means:

- Nothing leaves the device, including the photos
- It does **not** sync between phone and laptop
- Clearing site data wipes it

Use **Export** on one device and **Restore** on the other. Export regularly.

## Notes on the service worker

`public/sw.js` is deliberately **network-first for code** and cache-first only
for images. A pure cache-first app shell opens faster but means a deployed
update never reaches anyone who already installed the app — the cache always
wins and new code is never fetched. Offline still works: with no network the
code falls back to its cached copy.

`server.js` matches this: `no-cache` on html/css/js/manifest so a deploy
actually lands, and a long `max-age` only on images and icons.

## Deploying

See [DEPLOY.md](DEPLOY.md).

## Scope

This tracks adherence to a plan and measures angles. It deliberately has no
attractiveness score, no rating, no percentile and no paywall — the app category
this resembles is built on exactly those things, and they are the part worth
leaving out.

Calorie and macro targets in the Plan tab are estimates from one person's
height, weight, age and training, and should be adjusted from real results after
three weeks. Sprays, sleep studies and orthodontics go through an actual
clinician.
