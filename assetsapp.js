const { createClient } = window.supabase;
const supabase = createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY);

function renderHeader() {
  const page = document.body.dataset.page || "";
  const header = document.getElementById("site-header");
  if (!header) return;

  header.innerHTML = `
    <header class="site-header">
      <div class="container header-inner">
        <a href="index.html" class="brand">
          <div class="brand-badge">✈</div>
          <div class="brand-text">
            <strong>travelia</strong>
            <small>Dream • Explore • Discover</small>
          </div>
        </a>

        <nav class="nav">
          <a href="index.html" class="${page === "home" ? "active" : ""}">Kryefaqja</a>
          <a href="destinations.html" class="${page === "destinations" ? "active" : ""}">Destinacionet</a>
          <a href="offers.html" class="${page === "offers" ? "active" : ""}">Ofertat</a>
          <a href="about.html" class="${page === "about" ? "active" : ""}">Rreth Nesh</a>
          <a href="gallery.html" class="${page === "gallery" ? "active" : ""}">Galeria</a>
          <a href="contact.html" class="${page === "contact" ? "active" : ""}">Kontakti</a>
        </nav>

        <div class="header-actions">
          <a href="admin.html" class="btn btn-outline">Admin</a>
          <a href="https://wa.me/38348722112?text=Pershendetje%20Travelia,%20dua%20nje%20oferte." class="btn btn-gold" target="_blank">WhatsApp</a>
        </div>
      </div>
    </header>
  `;
}

function renderFooter() {
  const footer = document.getElementById("site-footer");
  if (!footer) return;

  footer.innerHTML = `
    <footer class="site-footer">
      <div class="container footer-inner">
        <div class="brand">
          <div class="brand-badge">✈</div>
          <div class="brand-text">
            <strong>travelia</strong>
            <small>Dream • Explore • Discover</small>
          </div>
        </div>
        <div class="footer-copy">
          <strong>© 2026 Travelia L.L.C</strong> — Ferizaj, Kosovë • +383 48 722 112
        </div>
      </div>
    </footer>
  `;
}

function offerCard(offer) {
  const safeImg = offer.image || "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=1200&auto=format&fit=crop";
  return `
    <article class="offer-card">
      <img src="${safeImg}" alt="${offer.title}">
      <div class="offer-body">
        <div class="offer-meta">
          <span class="offer-destination">${offer.destination || ""}</span>
          <span class="offer-price">${offer.price || ""}</span>
        </div>
        <h3>${offer.title || ""}</h3>
        <p>${offer.description || ""}</p>
        <div class="offer-actions">
          <a class="btn btn-dark" href="https://wa.me/38348722112?text=Pershendetje%20Travelia,%20dua%20oferte%20per%20${encodeURIComponent(offer.title || "")}" target="_blank">Rezervo</a>
        </div>
      </div>
    </article>
  `;
}

async function fetchOffers(destination = "all") {
  let query = supabase
    .from("offers")
    .select("*")
    .order("created_at", { ascending: false });

  if (destination !== "all") {
    query = query.eq("destination", destination);
  }

  const { data, error } = await query;
  if (error) {
    console.error("Supabase fetch error:", error);
    return [];
  }
  return data || [];
}

async function renderHomeOffers(destination = "all") {
  const grid = document.getElementById("offersGrid");
  const empty = document.getElementById("offersEmpty");
  if (!grid) return;

  const offers = await fetchOffers(destination);
  grid.innerHTML = offers.map(offerCard).join("");
  if (empty) empty.classList.toggle("hidden", offers.length > 0);
}

async function renderOffersPage(destination = "all") {
  const grid = document.getElementById("offersPageGrid");
  const empty = document.getElementById("offersPageEmpty");
  if (!grid) return;

  const offers = await fetchOffers(destination);
  grid.innerHTML = offers.map(offerCard).join("");
  if (empty) empty.classList.toggle("hidden", offers.length > 0);
}

function bindHomeFilters() {
  const select = document.getElementById("destinationFilter");
  const btn = document.getElementById("searchBtn");
  const tags = document.querySelectorAll(".tag");

  if (btn && select) {
    btn.addEventListener("click", () => {
      renderHomeOffers(select.value);
      const section = document.getElementById("offersGrid");
      if (section) section.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  tags.forEach(tag => {
    tag.addEventListener("click", () => {
      const value = tag.dataset.destination || "all";
      if (select) select.value = value;
      renderHomeOffers(value);
      const section = document.getElementById("offersGrid");
      if (section) section.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
}

function bindOffersPageFilter() {
  const filter = document.getElementById("offersPageFilter");
  if (!filter) return;
  filter.addEventListener("change", () => renderOffersPage(filter.value));
}

async function init() {
  renderHeader();
  renderFooter();

  const page = document.body.dataset.page;

  if (page === "home") {
    await renderHomeOffers();
    bindHomeFilters();
  }

  if (page === "offers") {
    await renderOffersPage();
    bindOffersPageFilter();
  }
}

init();