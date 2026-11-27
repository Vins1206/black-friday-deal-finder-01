# DealSleuth — Real Black Friday & Cyber Monday Deals 2026

[![Black Friday Deal Finder](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![Rank](https://make.fun/badge/black-friday-deal-finder-01/Vins1206/black-friday-deal-finder-01/rank.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![Reward](https://make.fun/badge/black-friday-deal-finder-01/Vins1206/black-friday-deal-finder-01/reward.svg)](https://make.fun/c/black-friday-deal-finder-01)

**DealSleuth** is a deal finder for Black Friday 2026 (Nov 27) and Cyber Monday
(Nov 30): 28 real deals, each price checked on **Nov 27, 2026** at its store or
in a deals source that names the store. Every deal shows the product, the store,
a link to the store, the sale price, the usual price, the discount, the saving,
the source, and the check date — plus an honest verdict on whether it is really
a deal.

## What makes it a finder, not a list

- **Search** across product, brand, store and category.
- **Filters** by category (chips), store, and minimum discount (20/30/40/50%+).
- **Sort** by biggest % off, biggest dollar saving, lowest sale price, or new
  lows first.
- **Verdict on every deal**: `NEW LOW` (lowest price ever tracked), `STRONG
  DEAL` (a deep cut off a stable usual price), `ROUTINE SALE` (a real but
  small or recurring discount), or `WEAK ANCHOR` (the “was” price was raised
  before the sale, so the % off overstates the saving).
- **Shareable filtered views**: filters live in the URL hash
  (`#q=airpods&cat=Audio&min=40`), so any view can be linked or screenshotted.
- **Live stats**: deal count, store count, new lows, and combined savings are
  computed from the data, not typed in.

## How to run it

The site is plain static files under `app/` — no build step, no network
request, no framework. Serve `app/` with any static server:

```sh
cd app && python3 -m http.server 8080
```

then open <http://localhost:8080> in desktop Chrome or on a phone.

## How the deals were checked

Each deal was found and checked by the maker on Nov 27, 2026, reading the price
at the store or in a deals source that names the store (Best Buy's Nov 17
announcement, 9to5Toys, Mashable, FlashDealFeed, BeeBulletin, Neeshu, and
others — named on every card). The discount and the saving on each card are
computed from the two prices, never typed in. Prices move during Black Friday
week, so the site tells shoppers to confirm the price at the store.

## Layout

- `main.ts` — the hand-in program: copies `app/` and `screenshots/` to
  `/output` and writes `dossier.json` (Node 22, standard library only).
- `vendor/makefun-frontend.ts` — the kit's copy, unchanged.
- `app/index.html` — the page structure.
- `app/style.css` — the whole look (system fonts, no outside assets).
- `app/deals.js` — the 28 checked deals with store links and verdicts.
- `app/filters.js` — filtering, sorting, and hash state.
- `app/main.js` — rendering and wiring.
- `screenshots/` — real renders of the site in a browser (desktop + phone).

Built for the [Black Friday deal finder bounty](https://make.fun/c/black-friday-deal-finder-01)
on make.fun. DealSleuth is independent and is not affiliated with any store
named here.
