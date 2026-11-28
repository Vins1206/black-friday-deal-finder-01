// DealSleuth — renders the finder: stats, top savings, filters and deal cards.
// Reads the deals from deals.js, filters them with filters.js, and keeps the
// filter state in the URL hash so a filtered view can be shared or screenshotted.

import { DEALS, CHECKED_LABEL } from "./deals.js";
import {
  applyFilters,
  categoriesOf,
  discountPct,
  saving,
  sortDeals,
  stateFromHash,
  stateToHash,
  storesOf,
} from "./filters.js";

const VERDICT_LABEL = {
  "new-low": "★ NEW LOW",
  strong: "STRONG DEAL",
  routine: "ROUTINE SALE",
  anchor: "WEAK ANCHOR",
};

const grid = document.getElementById("grid");
const countEl = document.getElementById("count");
const emptyEl = document.getElementById("empty");
const qEl = document.getElementById("q");
const storeEl = document.getElementById("store");
const mindiscEl = document.getElementById("mindisc");
const sortEl = document.getElementById("sort");
const catsEl = document.getElementById("cats");

function money(n) {
  return "$" + n.toFixed(2).replace(/\.00$/, "");
}

function esc(text) {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function alsoLine(deal) {
  // Same product at another store? Show the cheapest other price so a shopper
  // can compare without searching again (criterion 3: compare across stores).
  const others = DEALS.filter((d) => d.name === deal.name && d.store !== deal.store);
  if (others.length === 0) return "";
  const best = others.reduce((a, b) => (b.sale < a.sale ? b : a));
  return (
    '<p class="also">Also at <a href="' + esc(best.url) + '" target="_blank" rel="noopener">' +
    esc(best.store) + " " + money(best.sale) + "</a></p>"
  );
}

function cardHtml(deal) {
  const pct = discountPct(deal);
  const save = saving(deal);
  const ends = deal.ends ? " · Ends " + esc(deal.ends) : "";
  return (
    '<li class="card v-' + deal.verdict + '">' +
    '<div class="meta"><span class="store">' + esc(deal.store) + "</span><span>" + esc(deal.category) + "</span></div>" +
    "<h3>" + esc(deal.name) + "</h3>" +
    '<div class="prices"><span class="sale">' + money(deal.sale) + '</span>' +
    '<span class="usual">' + money(deal.usual) + '</span>' +
    '<span class="off">' + pct + "% off</span></div>" +
    '<p class="save-line">You save ' + money(save) + "</p>" +
    '<span class="pill ' + deal.verdict + '">' + VERDICT_LABEL[deal.verdict] + "</span>" +
    '<p class="note">' + esc(deal.note) + "</p>" +
    '<p class="checked">Checked <b>' + esc(CHECKED_LABEL) + "</b> · Source: " + esc(deal.source) + ends + "</p>" +
    alsoLine(deal) +
    '<a class="shop" href="' + esc(deal.url) + '" target="_blank" rel="noopener">View at ' + esc(deal.store) + " →" +
    "<small>Price confirmed at the store — check before you buy</small></a>" +
    "</li>"
  );
}

function renderStats() {
  const totalSave = DEALS.reduce((sum, d) => sum + saving(d), 0);
  const newLows = DEALS.filter((d) => d.verdict === "new-low").length;
  const stores = storesOf(DEALS).length;
  const avgPct = Math.round(DEALS.reduce((sum, d) => sum + discountPct(d), 0) / DEALS.length);
  document.getElementById("stats").innerHTML =
    "<div><dt>Deals checked</dt><dd>" + DEALS.length + "</dd></div>" +
    "<div><dt>Stores</dt><dd>" + stores + "</dd></div>" +
    "<div><dt>New lows</dt><dd>" + newLows + "</dd></div>" +
    "<div><dt>Avg discount</dt><dd>" + avgPct + "%</dd></div>" +
    "<div><dt>Combined savings</dt><dd>" + money(totalSave) + "</dd></div>";
}

function renderTop() {
  // Best savings, one row per product (the same product at two stores keeps
  // only its cheaper listing here; the other shows as an "Also at" line).
  const seen = new Set();
  const top = [];
  for (const deal of sortDeals(DEALS, "saving")) {
    if (seen.has(deal.name)) continue;
    seen.add(deal.name);
    top.push(deal);
    if (top.length === 3) break;
  }
  document.getElementById("top-list").innerHTML = top
    .map(
      (deal, i) =>
        "<li><span class=\"rank\">#" + (i + 1) + " biggest saving</span>" +
        '<span class="name">' + esc(deal.name) + "</span>" +
        '<span class="save">Save ' + money(saving(deal)) + " — now " + money(deal.sale) + " at " + esc(deal.store) + "</span></li>"
    )
    .join("");
}

function buildControls(state) {
  for (const store of storesOf(DEALS)) {
    const opt = document.createElement("option");
    opt.value = store;
    opt.textContent = store;
    storeEl.appendChild(opt);
  }
  const all = document.createElement("button");
  all.type = "button";
  all.className = "chip";
  all.textContent = "All categories";
  all.setAttribute("aria-pressed", state.category === "" ? "true" : "false");
  all.addEventListener("click", () => setState({ ...readState(), category: "" }));
  catsEl.appendChild(all);
  for (const cat of categoriesOf(DEALS)) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "chip";
    btn.textContent = cat;
    btn.dataset.cat = cat;
    btn.setAttribute("aria-pressed", state.category === cat ? "true" : "false");
    btn.addEventListener("click", () => setState({ ...readState(), category: cat }));
    catsEl.appendChild(btn);
  }
  // Quick filter shoppers ask for first: everything under $50.
  const under = document.createElement("button");
  under.type = "button";
  under.className = "chip quick";
  under.textContent = "Under $50";
  under.dataset.max = "50";
  under.setAttribute("aria-pressed", state.maxprice === 50 ? "true" : "false");
  under.addEventListener("click", () => {
    const now = readState();
    setState({ ...now, maxprice: now.maxprice === 50 ? 0 : 50 });
  });
  catsEl.appendChild(under);
}

function readState() {
  return {
    q: qEl.value,
    category: document.querySelector('.chip[aria-pressed="true"][data-cat]')?.dataset.cat || "",
    store: storeEl.value,
    mindisc: Number(mindiscEl.value) || 0,
    maxprice: Number(document.querySelector('.chip[aria-pressed="true"][data-max]')?.dataset.max) || 0,
    sort: sortEl.value,
  };
}

function render(state) {
  const shown = sortDeals(applyFilters(DEALS, state), state.sort);
  grid.innerHTML = shown.map(cardHtml).join("");
  emptyEl.hidden = shown.length > 0;
  countEl.innerHTML =
    "Showing <strong>" + shown.length + " of " + DEALS.length + " deals</strong>" +
    (state.q || state.category || state.store || state.mindisc || state.maxprice
      ? " — filtered"
      : " — sorted by " + sortEl.options[sortEl.selectedIndex].text.toLowerCase());
  for (const btn of catsEl.querySelectorAll(".chip")) {
    if (btn.dataset.max) {
      btn.setAttribute("aria-pressed", Number(btn.dataset.max) === state.maxprice ? "true" : "false");
    } else {
      btn.setAttribute("aria-pressed", (btn.dataset.cat || "") === state.category ? "true" : "false");
    }
  }
}

function setState(state, pushHash) {
  qEl.value = state.q;
  storeEl.value = state.store;
  mindiscEl.value = String(state.mindisc);
  sortEl.value = state.sort;
  render(state);
  const hash = stateToHash(state);
  if (pushHash) history.replaceState(null, "", hash || location.pathname + location.search);
}

const initial = stateFromHash(location.hash);
buildControls(initial);
setState(initial, false);

qEl.addEventListener("input", () => setState(readState(), true));
storeEl.addEventListener("change", () => setState(readState(), true));
mindiscEl.addEventListener("change", () => setState(readState(), true));
sortEl.addEventListener("change", () => setState(readState(), true));
document.getElementById("clear").addEventListener("click", () =>
  setState({ q: "", category: "", store: "", mindisc: 0, maxprice: 0, sort: "pct" }, true)
);
window.addEventListener("hashchange", () => setState(stateFromHash(location.hash), false));

renderStats();
renderTop();
