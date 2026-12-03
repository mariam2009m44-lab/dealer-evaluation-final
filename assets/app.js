"use strict";

/* Sample dataset mirrored from the dealer-api service (dealer-api/server.js). */
const DEALERS = [
  { id: 1, name: "Kansas City Motors", city: "Kansas City", state: "Kansas", address: "1200 Main Street", phone: "555-0101", img: "assets/img/dealer1.jpg" },
  { id: 2, name: "Sunrise Auto Center", city: "Wichita", state: "Kansas", address: "44 Central Avenue", phone: "555-0102", img: "assets/img/dealer2.jpg" },
  { id: 3, name: "Metro Auto Group", city: "Chicago", state: "Illinois", address: "85 Lake Street", phone: "555-0103", img: "assets/img/dealer3.jpg" },
  { id: 4, name: "Desert Drive Autos", city: "Phoenix", state: "Arizona", address: "19 Camelback Road", phone: "555-0104", img: "assets/img/dealer4.jpg" },
  { id: 5, name: "Coastal Car Sales", city: "Tampa", state: "Florida", address: "260 Bay Street", phone: "555-0105", img: "assets/img/dealer5.jpg" }
];

const SEED_REVIEWS = [
  { id: 1, dealer_id: 1, name: "Alex", car_make: "Toyota", purchase_date: "2024-05-10", review: "Friendly team and clear pricing.", rating: 5 },
  { id: 2, dealer_id: 1, name: "Jordan", car_make: "Honda", purchase_date: "2024-02-18", review: "Helpful staff and smooth purchase.", rating: 4 },
  { id: 3, dealer_id: 2, name: "Sam", car_make: "Ford", purchase_date: "2023-11-03", review: "Good selection and professional service.", rating: 4 }
];

const MAKES = ["Acura", "Audi", "BMW", "Chevrolet", "Ford", "Honda", "Hyundai", "Kia", "Mercedes-Benz", "Nissan", "Subaru", "Toyota", "Volkswagen"];

/* Same word lists as the Express /analyze endpoint. */
const POS = ["great", "good", "friendly", "helpful", "smooth", "excellent", "clear", "professional"];
const NEG = ["bad", "poor", "rude", "terrible", "slow", "problem", "unhelpful"];

function sentiment(text) {
  const t = String(text || "").toLowerCase();
  const score = POS.filter(w => t.includes(w)).length - NEG.filter(w => t.includes(w)).length;
  return score > 0 ? "positive" : score < 0 ? "negative" : "neutral";
}

/* Reviews = seed data + anything the visitor submitted (kept in this browser). */
const LS_KEY = "drh-reviews";
function storedReviews() {
  try { return JSON.parse(localStorage.getItem(LS_KEY)) || []; } catch { return []; }
}
function allReviews(dealerId) {
  return SEED_REVIEWS.filter(r => r.dealer_id === dealerId)
    .concat(storedReviews().filter(r => r.dealer_id === dealerId));
}
function isMine(r) { return storedReviews().some(m => m.id === r.id && m.dealer_id === r.dealer_id); }
function dealerName(id) { const d = DEALERS.find(x => x.id === id); return d ? d.name : ""; }

const STATES = [...new Set(DEALERS.map(d => d.state))];
let activeState = "";
let query = "";

const $ = s => document.querySelector(s);

function stars(rating) {
  const n = Math.round(rating);
  return "★★★★★".slice(0, n) + "☆☆☆☆☆".slice(0, 5 - n);
}

function avgRating(dealerId) {
  const rs = allReviews(dealerId);
  if (!rs.length) return null;
  return rs.reduce((a, r) => a + (r.rating || 0), 0) / rs.length;
}

function renderChips() {
  const box = $("#state-chips");
  box.innerHTML = "";
  ["", ...STATES].forEach(st => {
    const b = document.createElement("button");
    b.className = "chip" + (st === activeState ? " active" : "");
    b.textContent = st || "All states";
    b.addEventListener("click", () => { activeState = st; renderChips(); renderCards(); });
    box.appendChild(b);
  });
}

function renderCards() {
  const box = $("#cards");
  box.innerHTML = "";
  const q = query.trim().toLowerCase();
  const list = DEALERS.filter(d =>
    (!activeState || d.state === activeState) &&
    (!q || d.name.toLowerCase().includes(q) || d.city.toLowerCase().includes(q))
  );
  $("#empty").hidden = list.length > 0;
  list.forEach((d, i) => {
    const avg = avgRating(d.id);
    const count = allReviews(d.id).length;
    const card = document.createElement("article");
    card.className = "card reveal";
    card.style.transitionDelay = Math.min(i * 70, 350) + "ms";
    card.innerHTML = `
      <div class="card-media">
        <img src="${d.img}" alt="Showroom of ${d.name}" loading="lazy">
        <span class="state-tag">${d.state}</span>
        <span class="rating-pill"><span class="stars">${avg ? stars(avg) : "☆☆☆☆☆"}</span>${avg ? avg.toFixed(1) : "New"}</span>
      </div>
      <div class="card-body">
        <h3>${d.name}</h3>
        <p class="card-meta">${d.city} · ${d.address}<br>☎ ${d.phone} · ${count ? count + (count === 1 ? " review" : " reviews") : "No reviews yet"}</p>
        <button class="card-link" data-dealer="${d.id}">Details &amp; reviews <span class="arrow">→</span></button>
      </div>`;
    card.querySelector("[data-dealer]").addEventListener("click", () => openModal(d.id));
    box.appendChild(card);
  });
  observeReveals();
}

function renderMakes() {
  const track = $("#makes-track");
  const items = MAKES.map(m => `<span>${m}</span>`).join("");
  track.innerHTML = items + items; /* duplicated for the seamless loop */
}

/* Latest reviews section: newest first, seed + the visitor's own. */
function renderReviewCards() {
  const box = $("#review-cards");
  if (!box) return;
  const rs = SEED_REVIEWS.concat(storedReviews())
    .slice()
    .sort((a, b) => String(b.purchase_date).localeCompare(String(a.purchase_date)));
  box.innerHTML = "";
  rs.forEach((r, i) => {
    const s = sentiment(r.review);
    const el = document.createElement("article");
    el.className = "review-card reveal";
    el.style.transitionDelay = Math.min(i * 80, 320) + "ms";
    el.innerHTML = `
      <blockquote>${escapeHtml(r.review)}</blockquote>
      <span class="stars">${stars(r.rating || 0)}</span>
      <div class="review-foot">
        <div class="review-who">
          <strong>${escapeHtml(r.name)}${isMine(r) ? ' <span class="you-badge">You</span>' : ""}</strong>
          <span>${escapeHtml(r.car_make)} · ${formatDate(r.purchase_date)} · ${dealerName(r.dealer_id)}</span>
        </div>
        <span class="sentiment ${s}">${s}</span>
      </div>`;
    box.appendChild(el);
  });
}

/* Animated counters in the stats strip. */
function countUp(el) {
  const target = Number(el.dataset.count || 0);
  const suffix = el.dataset.suffix || "";
  const dur = 1100;
  const t0 = performance.now();
  function tick(t) {
    const p = Math.min((t - t0) / dur, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.round(target * eased) + suffix;
    if (p < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

/* Modal */
let modalDealer = null;
function openModal(id) {
  modalDealer = DEALERS.find(d => d.id === id);
  $("#modal-img").src = modalDealer.img;
  $("#modal-img").alt = "Showroom of " + modalDealer.name;
  $("#modal-state").textContent = modalDealer.state;
  $("#modal-title").textContent = modalDealer.name;
  $("#modal-meta").textContent = `${modalDealer.address}, ${modalDealer.city}, ${modalDealer.state} · ☎ ${modalDealer.phone}`;
  renderModalReviews();
  const sel = $("#make-select");
  sel.innerHTML = MAKES.map(m => `<option>${m}</option>`).join("");
  $("#form-error").hidden = true;
  $("#review-form").reset();
  $("#modal").hidden = false;
  document.body.style.overflow = "hidden";
}
function closeModal() {
  $("#modal").hidden = true;
  document.body.style.overflow = "";
  modalDealer = null;
}

function renderModalReviews() {
  const rs = allReviews(modalDealer.id);
  const avg = avgRating(modalDealer.id);
  $("#modal-rating").innerHTML = avg
    ? `<span class="stars">${stars(avg)}<small>${avg.toFixed(1)} average · ${rs.length} ${rs.length === 1 ? "review" : "reviews"}</small></span>`
    : `<span class="stars">☆☆☆☆☆<small>No reviews yet — be the first.</small></span>`;
  const box = $("#modal-reviews");
  box.innerHTML = "";
  if (!rs.length) {
    box.innerHTML = `<p class="review-meta">No reviews for this dealership yet.</p>`;
    return;
  }
  rs.forEach(r => {
    const s = sentiment(r.review);
    const el = document.createElement("div");
    el.className = "review";
    el.innerHTML = `
      <div class="review-head">
        <span><strong>${escapeHtml(r.name)}</strong>${isMine(r) ? '<span class="you-badge">You</span>' : ""}
        <span class="review-meta"> · ${escapeHtml(r.car_make)} · ${formatDate(r.purchase_date)}</span></span>
        <span class="sentiment ${s}">${s}</span>
      </div>
      <span class="stars">${stars(r.rating || 0)}</span>
      <p>${escapeHtml(r.review)}</p>`;
    box.appendChild(el);
  });
}

function formatDate(iso) {
  const d = new Date(iso + "T00:00:00");
  return isNaN(d) ? iso : d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}
function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

$("#review-form").addEventListener("submit", e => {
  e.preventDefault();
  const f = new FormData(e.target);
  const name = (f.get("name") || "").trim();
  const make = f.get("car_make");
  const date = f.get("purchase_date");
  const text = (f.get("review") || "").trim();
  const rating = Number(f.get("rating"));
  const err = $("#form-error");
  if (!name || !make || !date || !text) {
    err.textContent = "Please fill in every field before submitting.";
    err.hidden = false;
    return;
  }
  const mine = storedReviews();
  mine.push({
    id: Date.now(), dealer_id: modalDealer.id, name, car_make: make,
    purchase_date: date, review: text, rating
  });
  localStorage.setItem(LS_KEY, JSON.stringify(mine));
  renderModalReviews();
  renderCards();
  renderReviewCards();
  e.target.reset();
  err.hidden = true;
  $("#modal-reviews").lastElementChild?.scrollIntoView({ behavior: "smooth", block: "nearest" });
});

document.querySelectorAll("[data-close]").forEach(el => el.addEventListener("click", closeModal));
document.addEventListener("keydown", e => { if (e.key === "Escape" && !$("#modal").hidden) closeModal(); });

$("#search").addEventListener("input", e => { query = e.target.value; renderCards(); });

/* Reveal-on-scroll + counters */
let observer;
function observeReveals() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.querySelectorAll("[data-count]").forEach(el => { el.textContent = el.dataset.count + (el.dataset.suffix || ""); });
    return;
  }
  observer = observer || new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      en.target.classList.add("in");
      en.target.querySelectorAll("[data-count]").forEach(countUp);
      if (en.target.dataset && en.target.dataset.count) countUp(en.target);
      observer.unobserve(en.target);
    });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal:not(.in)").forEach(el => observer.observe(el));
}

renderChips();
renderCards();
renderMakes();
renderReviewCards();
observeReveals();
