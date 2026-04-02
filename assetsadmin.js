const { createClient } = window.supabase;
const supabase = createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY);

function renderHeader() {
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
          <a href="index.html">Kryefaqja</a>
          <a href="offers.html">Ofertat</a>
          <a href="contact.html">Kontakti</a>
          <a href="admin.html" class="active">Admin</a>
        </nav>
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
        <div class="footer-copy"><strong>Travelia Admin</strong> — live management panel</div>
      </div>
    </footer>
  `;
}

const loginForm = document.getElementById("loginForm");
const loginEmail = document.getElementById("loginEmail");
const loginPassword = document.getElementById("loginPassword");
const loginMessage = document.getElementById("loginMessage");
const logoutBtn = document.getElementById("logoutBtn");

const offerForm = document.getElementById("offerForm");
const offerId = document.getElementById("offerId");
const offerTitle = document.getElementById("offerTitle");
const offerDestination = document.getElementById("offerDestination");
const offerPrice = document.getElementById("offerPrice");
const offerImage = document.getElementById("offerImage");
const offerDescription = document.getElementById("offerDescription");
const offerMessage = document.getElementById("offerMessage");
const adminOffersList = document.getElementById("adminOffersList");
const resetOfferBtn = document.getElementById("resetOfferBtn");

function setMessage(el, text, type = "") {
  el.textContent = text;
  el.className = `form-message ${type}`.trim();
}

function setLoggedInUI(loggedIn) {
  offerForm.classList.toggle("hidden", !loggedIn);
  logoutBtn.classList.toggle("hidden", !loggedIn);
}

async function getSession() {
  const { data, error } = await supabase.auth.getSession();
  if (error) {
    console.error(error);
    return null;
  }
  return data.session;
}

async function signIn(email, password) {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
}

async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

function resetForm() {
  offerId.value = "";
  offerTitle.value = "";
  offerDestination.value = "";
  offerPrice.value = "";
  offerImage.value = "";
  offerDescription.value = "";
}

async function fetchAdminOffers() {
  const { data, error } = await supabase
    .from("offers")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error(error);
    adminOffersList.innerHTML = `<div class="empty-state">Gabim gjatë marrjes së ofertave.</div>`;
    return;
  }

  if (!data.length) {
    adminOffersList.innerHTML = `<div class="empty-state">Nuk ka oferta ende.</div>`;
    return;
  }

  adminOffersList.innerHTML = data.map(offer => `
    <div class="admin-offer-row">
      <img src="${offer.image}" alt="${offer.title}">
      <div class="admin-offer-info">
        <h3>${offer.title}</h3>
        <p><strong>${offer.destination}</strong> • ${offer.price}</p>
        <p>${offer.description}</p>
      </div>
      <div class="admin-offer-buttons">
        <button class="btn btn-outline edit-offer" data-id="${offer.id}">Edit</button>
        <button class="btn btn-dark delete-offer" data-id="${offer.id}">Delete</button>
      </div>
    </div>
  `).join("");

  bindAdminButtons(data);
}

function bindAdminButtons(offers) {
  document.querySelectorAll(".edit-offer").forEach(btn => {
    btn.addEventListener("click", () => {
      const item = offers.find(o => o.id === btn.dataset.id);
      if (!item) return;

      offerId.value = item.id;
      offerTitle.value = item.title;
      offerDestination.value = item.destination;
      offerPrice.value = item.price;
      offerImage.value = item.image;
      offerDescription.value = item.description;
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });

  document.querySelectorAll(".delete-offer").forEach(btn => {
    btn.addEventListener("click", async () => {
      const confirmed = confirm("A je i sigurt që don me fshi ofertën?");
      if (!confirmed) return;

      const { error } = await supabase.from("offers").delete().eq("id", btn.dataset.id);
      if (error) {
        setMessage(offerMessage, error.message, "error");
        return;
      }

      setMessage(offerMessage, "Oferta u fshi me sukses.", "success");
      fetchAdminOffers();
    });
  });
}

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  setMessage(loginMessage, "");

  try {
    await signIn(loginEmail.value.trim(), loginPassword.value);
    setMessage(loginMessage, "U kyçe me sukses.", "success");
    setLoggedInUI(true);
    fetchAdminOffers();
  } catch (err) {
    setMessage(loginMessage, err.message, "error");
  }
});

logoutBtn.addEventListener("click", async () => {
  try {
    await signOut();
    setLoggedInUI(false);
    setMessage(loginMessage, "U çkyçe.", "success");
  } catch (err) {
    setMessage(loginMessage, err.message, "error");
  }
});

offerForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  setMessage(offerMessage, "");

  const payload = {
    title: offerTitle.value.trim(),
    destination: offerDestination.value.trim(),
    price: offerPrice.value.trim(),
    image: offerImage.value.trim(),
    description: offerDescription.value.trim()
  };

  try {
    if (offerId.value) {
      const { error } = await supabase
        .from("offers")
        .update(payload)
        .eq("id", offerId.value);

      if (error) throw error;
      setMessage(offerMessage, "Oferta u përditësua me sukses.", "success");
    } else {
      const { error } = await supabase.from("offers").insert([payload]);
      if (error) throw error;
      setMessage(offerMessage, "Oferta u shtua me sukses.", "success");
    }

    resetForm();
    fetchAdminOffers();
  } catch (err) {
    setMessage(offerMessage, err.message, "error");
  }
});

resetOfferBtn.addEventListener("click", resetForm);

async function initAdmin() {
  renderHeader();
  renderFooter();

  const session = await getSession();
  setLoggedInUI(!!session);

  if (session) {
    fetchAdminOffers();
  } else {
    adminOffersList.innerHTML = `<div class="empty-state">Kyçu si admin për të menaxhuar ofertat.</div>`;
  }
}

initAdmin();