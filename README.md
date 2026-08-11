<p align="center">
  <img src="docs/screenshots/all-packed-hero.png" alt="All Packed — Pack what matters. Leave the rest." width="100%">
</p>

<h1 align="center">All Packed 🧳</h1>

<p align="center">
  <strong>Pack what matters. Leave the rest.</strong><br>
  A calm packing list that starts sensible, stays personal, and never needs an account.
</p>

<p align="center">
  <a href="https://allpacked.virpo.io"><strong>Open All Packed ↗</strong></a>
</p>

## One list. More than ten years of trips.

For more than ten years, I packed from the same Excel sheet. Japan for a month, Brussels for three days, ski weekends, climbing trips, family holidays—the ritual was always the same: open the master list, delete most of it, then check the strange little things I would otherwise forget.

All Packed keeps that useful memory and removes the spreadsheet ceremony.

Choose the shape of the trip. It brings the likely things forward, suggests deliberately lean quantities, and draws a quiet line above everything you probably do not need. That second list never disappears; sometimes the weird item is exactly the one worth remembering.

<p align="center">
  <img src="docs/screenshots/all-packed-app.png" alt="The All Packed desktop interface with trip filters and a calm categorized packing list" width="88%">
</p>

## It gets out of your way

The list is organized by where things usually live: clothes, toiletries, documents, electronics, gear, and the miscellaneous drawer. Presets cover city breaks, work, skiing, climbing, hiking, beaches, and longer trips. Small filters add the real context—flying, cold weather, camping, photography, or travelling with a kid.

Trip length matters, but it does not take over the screen. Quantities stay small and quiet. The recommendation model intentionally leans toward packing reasonably rather than preparing for every possible universe.

## Check. Breathe. Keep moving.

<p align="center">
  <img src="docs/screenshots/all-packed-mobile.png" alt="All Packed on a phone with two items checked" width="390">
</p>

Checking an item does not immediately make it jump away from your finger. It stays put for two seconds so an accidental tap is easy to undo. When you scroll—or the moment passes—packed items settle below the unfinished ones and the visible list contracts.

A small progress ring tells you enough. Once packing starts, supported browsers keep the screen awake.

## Yours, locally

Add an item, rename one, remove old camp relics, or teach a new item which trips it belongs to. Your current trip and personal inventory are kept in browser `localStorage`.

There is no account, server, database, analytics script, or cloud sync. Refreshing is safe. **New trip** clears progress but keeps your personal list. **Restore original list** removes inventory edits without touching the trip you are packing.

All Packed speaks English and Slovak. It chooses Slovak for Slovak/Czech locales or the Bratislava/Prague timezone, otherwise English; the quiet language switch lives at the very bottom. The family add-on is **Kid** in English and **Oliver** in Slovak.

## What is inside

- Deterministic recommendations—no opaque API and no network dependency
- Weekend, city, long-trip, work, ski, climbing, hiking, and beach presets
- Context filters and lean quantity suggestions
- A fully reviewable **Probably not needed** list, ranked by remaining relevance
- Local add, rename, remove, and promote controls
- Installable web-app metadata and screen wake lock support
- Responsive, keyboard-friendly interface with reduced-motion support
- 130+ bilingual items descended from the original packing spreadsheet

## Run it

All Packed is plain HTML, CSS, and JavaScript. No build step is required.

```sh
git clone https://github.com/virpo/all-packed.git
cd all-packed
python3 -m http.server 4174
```

Open `http://127.0.0.1:4174/`.

Run the complete test suite:

```sh
npm test
```

## Make the list yours

The bilingual inventory, categories, presets, and filters live in [`data.js`](data.js). Each item has a base likelihood, optional positive trip signals, optional exclusions, and an optional quantity strategy.

The scoring and quantity rules are deliberately small and readable in [`recommend.js`](recommend.js). Browser-state validation and reset boundaries live in [`state.js`](state.js). Interaction and rendering live in [`app.js`](app.js).

Marketing images are reproducible too: [`marketing/hero.html`](marketing/hero.html) composes the README hero from an actual application screenshot, while [`og.html`](og.html) generates the sharing image.

## Contributing

Useful improvements are welcome—especially better defaults, missing everyday items, language corrections, accessibility fixes, and recommendation rules grounded in real trips. Keep the interface calm, the logic deterministic, and the default list lighter than your anxious brain wants it to be.

All Packed is available under the [MIT License](LICENSE).
