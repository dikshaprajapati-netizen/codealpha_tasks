// ==============================
// AURA IMAGE GALLERY
// ==============================

const images = [
    { id: 1, title: "Mountain Escape",     category: "nature",       url: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800" },
    { id: 2, title: "Modern Architecture", category: "architecture", url: "https://images.unsplash.com/photo-1487958449943-2429e8be8625?w=800" },
    { id: 3, title: "Ocean View",          category: "nature",       url: "https://images.unsplash.com/photo-1500375592092-40eb2168fd21?w=800" },
    { id: 4, title: "City Streets",        category: "travel",       url: "https://images.unsplash.com/photo-1519501025264-65ba15a82390?w=800" },
    { id: 5, title: "Creative Space",      category: "art",          url: "https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?w=800" },
    { id: 6, title: "Forest Journey",      category: "nature",       url: "https://images.unsplash.com/photo-1448375240586-882707db888b?w=800" },
    { id: 7, title: "Urban Design",        category: "architecture", url: "https://images.unsplash.com/photo-1511818966892-d7d671e672a2?w=800" },
    { id: 8, title: "Valley Sunrise",      category: "travel",       url: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800" }
];

const grid = document.getElementById("grid");
const countEl = document.getElementById("imageCount");
const emptyEl = document.getElementById("empty");
const searchInput = document.getElementById("searchInput");
const filtersEl = document.getElementById("filters");
const themeToggle = document.getElementById("themeToggle");

const lightbox = document.getElementById("lightbox");
const lbImg = document.getElementById("lbImg");
const lbCap = document.getElementById("lbCap");

let activeFilter = "all";
let query = "";
let visible = [];
let current = 0;

// fallback agar koi Unsplash image load na ho
const fallback = (img) => `https://picsum.photos/seed/aura${img.id}/800/600`;

function render() {
    visible = images.filter(img =>
        (activeFilter === "all" || img.category === activeFilter) &&
        img.title.toLowerCase().includes(query)
    );

    grid.innerHTML = "";
    visible.forEach((img, i) => {
        const card = document.createElement("article");
        card.className = "card";
        card.innerHTML = `
            <img src="${img.url}" alt="${img.title}" loading="lazy">
            <div class="card-info">
                <h3>${img.title}</h3>
                <span>${img.category}</span>
            </div>`;
        const el = card.querySelector("img");
        el.addEventListener("error", () => { el.src = fallback(img); }, { once: true });
        card.addEventListener("click", () => openLightbox(i));
        grid.appendChild(card);
    });

    countEl.textContent = String(visible.length).padStart(2, "0");
    emptyEl.hidden = visible.length > 0;
}

// FILTERS + SEARCH
filtersEl.addEventListener("click", (e) => {
    const btn = e.target.closest(".filter-btn");
    if (!btn) return;
    document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    activeFilter = btn.dataset.filter;
    render();
});

searchInput.addEventListener("input", () => {
    query = searchInput.value.trim().toLowerCase();
    render();
});

// LIGHTBOX
function showLightbox() {
    const img = visible[current];
    lbImg.src = img.url;
    lbImg.onerror = () => { lbImg.onerror = null; lbImg.src = fallback(img); };
    lbImg.alt = img.title;
    lbCap.textContent = `${img.title} · ${img.category}`;
}
function openLightbox(i) {
    current = i;
    showLightbox();
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
}
function closeLightbox() {
    lightbox.hidden = true;
    document.body.style.overflow = "";
}
function step(d) {
    current = (current + d + visible.length) % visible.length;
    showLightbox();
}

document.getElementById("lbClose").addEventListener("click", closeLightbox);
document.getElementById("lbPrev").addEventListener("click", () => step(-1));
document.getElementById("lbNext").addEventListener("click", () => step(1));
lightbox.addEventListener("click", (e) => { if (e.target === lightbox) closeLightbox(); });
document.addEventListener("keydown", (e) => {
    if (lightbox.hidden) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") step(-1);
    if (e.key === "ArrowRight") step(1);
});

// THEME TOGGLE
function applyTheme(t) {
    document.documentElement.setAttribute("data-theme", t);
    themeToggle.textContent = t === "dark" ? "☾" : "☼";
}
let saved = "light";
try { saved = localStorage.getItem("aura-theme") || "light"; } catch (e) {}
applyTheme(saved);

themeToggle.addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
    try { localStorage.setItem("aura-theme", next); } catch (e) {}
});

render();