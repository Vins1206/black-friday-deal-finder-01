// DealSleuth — filtering, sorting and shareable filter state (one job: decide
// which deals show, and in what order). Pure functions over the deals list.

export function discountPct(deal) {
  return Math.round(((deal.usual - deal.sale) / deal.usual) * 100);
}

export function saving(deal) {
  return Math.round((deal.usual - deal.sale) * 100) / 100;
}

export function verdictRank(deal) {
  // New lows first, then strong deals, then routine sales, then weak anchors.
  if (deal.verdict === "new-low") return 0;
  if (deal.verdict === "strong") return 1;
  if (deal.verdict === "routine") return 2;
  return 3;
}

export function categoriesOf(deals) {
  const seen = [];
  for (const deal of deals) {
    if (!seen.includes(deal.category)) seen.push(deal.category);
  }
  return seen;
}

export function storesOf(deals) {
  const seen = [];
  for (const deal of deals) {
    if (!seen.includes(deal.store)) seen.push(deal.store);
  }
  return seen;
}

// state: { q, category, store, mindisc, maxprice, sort }
export function applyFilters(deals, state) {
  const q = state.q.trim().toLowerCase();
  return deals.filter((deal) => {
    if (state.category && deal.category !== state.category) return false;
    if (state.store && deal.store !== state.store) return false;
    if (discountPct(deal) < state.mindisc) return false;
    if (state.maxprice && deal.sale > state.maxprice) return false;
    if (q) {
      const hay = (deal.name + " " + deal.store + " " + deal.category + " " + deal.brand).toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function sortDeals(deals, sort) {
  const list = deals.slice();
  if (sort === "saving") {
    list.sort((a, b) => saving(b) - saving(a) || discountPct(b) - discountPct(a));
  } else if (sort === "price") {
    list.sort((a, b) => a.sale - b.sale || discountPct(b) - discountPct(a));
  } else if (sort === "newlow") {
    list.sort((a, b) => verdictRank(a) - verdictRank(b) || discountPct(b) - discountPct(a));
  } else {
    list.sort((a, b) => discountPct(b) - discountPct(a) || saving(b) - saving(a));
  }
  return list;
}

// Shareable state: #q=airpods&cat=Audio&store=Amazon&min=40&sort=saving
export function stateFromHash(hash) {
  const state = { q: "", category: "", store: "", mindisc: 0, maxprice: 0, sort: "pct" };
  const raw = hash.startsWith("#") ? hash.slice(1) : hash;
  if (!raw) return state;
  for (const part of raw.split("&")) {
    const eq = part.indexOf("=");
    if (eq < 0) continue;
    const key = part.slice(0, eq);
    const value = decodeURIComponent(part.slice(eq + 1).replace(/\+/g, " "));
    if (key === "q") state.q = value;
    if (key === "cat") state.category = value;
    if (key === "store") state.store = value;
    if (key === "min") state.mindisc = Number(value) || 0;
    if (key === "max") state.maxprice = Number(value) || 0;
    if (key === "sort") state.sort = value;
  }
  return state;
}

export function stateToHash(state) {
  const parts = [];
  if (state.q) parts.push("q=" + encodeURIComponent(state.q));
  if (state.category) parts.push("cat=" + encodeURIComponent(state.category));
  if (state.store) parts.push("store=" + encodeURIComponent(state.store));
  if (state.mindisc) parts.push("min=" + state.mindisc);
  if (state.maxprice) parts.push("max=" + state.maxprice);
  if (state.sort && state.sort !== "pct") parts.push("sort=" + encodeURIComponent(state.sort));
  return parts.length ? "#" + parts.join("&") : "";
}
