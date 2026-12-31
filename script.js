const phoneNumber = "221772016535";
const cart = new Map();
const cartDialog = document.querySelector(".cart-dialog");
const cartItems = document.querySelector(".cart-items");
const cartCount = document.querySelector(".cart-count");
const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector(".main-nav");
const cartToast = document.querySelector(".cart-toast");
const photoDialog = document.querySelector(".photo-dialog");
const photoPreview = document.querySelector(".photo-preview");
const photoTitle = document.querySelector("#photo-title");
const closePhoto = document.querySelector(".close-photo");
const photoCounter = document.querySelector(".photo-counter");
const photoPrevious = document.querySelector(".photo-prev");
const photoNext = document.querySelector(".photo-next");

document.querySelector("#year").textContent = new Date().getFullYear();

try {
  const savedCart = JSON.parse(localStorage.getItem("fakira-cart") || "{}");
  Object.entries(savedCart).forEach(([name, quantity]) => {
    if (typeof quantity === "number" && quantity >= 0.5 && quantity <= 6) {
      cart.set(name, { quantity });
    }
  });
} catch {
  localStorage.removeItem("fakira-cart");
}

const header = document.querySelector(".site-header");
const syncHeader = () => header.classList.toggle("scrolled", window.scrollY > 16);
window.addEventListener("scroll", syncHeader, { passive: true });
syncHeader();

const navLinks = [...document.querySelectorAll(".main-nav a")];
const sections = navLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

if ("IntersectionObserver" in window) {
  const sectionObserver = new IntersectionObserver((entries) => {
    const visible = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (!visible) return;
    navLinks.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === `#${visible.target.id}`);
    });
  }, { rootMargin: "-20% 0px -65%", threshold: [0.1, 0.25, 0.5] });
  sections.forEach((section) => sectionObserver.observe(section));
}

const revealTargets = document.querySelectorAll(
  ".section-heading, .filters, .product-card, .story-copy, .story-art, .contact-section > *"
);
revealTargets.forEach((element) => element.classList.add("reveal"));

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12 });
  revealTargets.forEach((element) => revealObserver.observe(element));
} else {
  revealTargets.forEach((element) => element.classList.add("visible"));
}

document.querySelectorAll(".filter-button").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".filter-button").forEach((filter) => {
      filter.classList.remove("active");
      filter.setAttribute("aria-pressed", "false");
    });
    button.classList.add("active");
    button.setAttribute("aria-pressed", "true");
    document.querySelectorAll(".product-card").forEach((card) => {
      card.hidden = button.dataset.filter !== "tout" && card.dataset.category !== button.dataset.filter;
    });
  });
});

document.querySelectorAll(".filter-button").forEach((button) => {
  const filter = button.dataset.filter;
  const count = filter === "tout"
    ? document.querySelectorAll(".product-card").length
    : document.querySelectorAll(`.product-card[data-category="${filter}"]`).length;
  const countNode = button.querySelector("span");
  if (countNode) countNode.textContent = String(count).padStart(2, "0");
});

const formatMeters = (meters) => Number.isInteger(meters)
  ? String(meters)
  : meters.toFixed(1).replace(/\.0$/, "");

const productCards = [...document.querySelectorAll(".product-card")];
let photoIndex = 0;

function showPhoto(index) {
  photoIndex = (index + productCards.length) % productCards.length;
  const card = productCards[photoIndex];
  const photo = card.querySelector(".product-photo");
  photoPreview.src = photo.src;
  photoPreview.alt = photo.alt;
  photoTitle.textContent = card.dataset.name;
  photoCounter.textContent = `${photoIndex + 1} / ${productCards.length}`;
}

productCards.forEach((card, index) => {
  const stock = card.querySelector(".product-stock");
  const meterControl = document.createElement("label");
  meterControl.className = "meter-control";
  meterControl.innerHTML = '<span>Choisir le métrage</span><span class="meter-select-wrap"><select aria-label="Nombre de mètres"><option value="0.5">0,5 m</option><option value="1">1 m</option><option value="1.5">1,5 m</option><option value="2">2 m</option><option value="2.5">2,5 m</option><option value="3">3 m</option><option value="3.5">3,5 m</option><option value="4">4 m</option><option value="4.5">4,5 m</option><option value="5">5 m</option><option value="5.5">5,5 m</option><option value="6" selected>6 m</option></select></span>';
  stock.before(meterControl);

  const photo = card.querySelector(".product-photo");
  photo.tabIndex = 0;
  photo.setAttribute("role", "button");
  photo.setAttribute("aria-label", `Afficher le ${card.dataset.name} en grand`);

  const openPhoto = () => {
    showPhoto(index);
    document.body.style.overflow = "hidden";
    photoDialog.showModal();
  };

  photo.addEventListener("click", openPhoto);
  photo.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openPhoto();
    }
  });
});

closePhoto.addEventListener("click", () => photoDialog.close());
photoPrevious.addEventListener("click", () => showPhoto(photoIndex - 1));
photoNext.addEventListener("click", () => showPhoto(photoIndex + 1));

photoDialog.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft") showPhoto(photoIndex - 1);
  if (event.key === "ArrowRight") showPhoto(photoIndex + 1);
});

let touchStartX = 0;
photoDialog.addEventListener("touchstart", (event) => {
  touchStartX = event.changedTouches[0].clientX;
}, { passive: true });
photoDialog.addEventListener("touchend", (event) => {
  const distance = event.changedTouches[0].clientX - touchStartX;
  if (Math.abs(distance) < 45) return;
  showPhoto(photoIndex + (distance < 0 ? 1 : -1));
}, { passive: true });

photoDialog.addEventListener("click", (event) => {
  if (event.target === photoDialog) photoDialog.close();
});
photoDialog.addEventListener("close", () => {
  document.body.style.overflow = "";
});

function renderCart() {
  const total = [...cart.values()].reduce((sum, item) => sum + item.quantity, 0);
  cartCount.textContent = `${formatMeters(total)} m`;
  cartItems.replaceChildren();
  cartDialog.classList.toggle("has-items", total > 0);
  localStorage.setItem(
    "fakira-cart",
    JSON.stringify(Object.fromEntries([...cart].map(([name, item]) => [name, item.quantity])))
  );

  cart.forEach((item, name) => {
    const row = document.createElement("div");
    row.className = "cart-row";
    const label = document.createElement("span");
    label.className = "cart-row-name";
    label.textContent = name;

    const controls = document.createElement("span");
    controls.className = "quantity-control";
    const decrement = document.createElement("button");
    decrement.type = "button";
    decrement.textContent = "−";
    decrement.setAttribute("aria-label", `Retirer 0,5 m de ${name}`);
    decrement.addEventListener("click", () => updateQuantity(name, -0.5));
    const quantity = document.createElement("span");
    quantity.textContent = `${formatMeters(item.quantity)} m`;
    quantity.className = "cart-meter-value";
    const increment = document.createElement("button");
    increment.type = "button";
    increment.textContent = "+";
    increment.setAttribute("aria-label", `Ajouter 0,5 m de ${name}`);
    increment.addEventListener("click", () => updateQuantity(name, 0.5));
    increment.disabled = item.quantity >= 6;

    controls.append(decrement, quantity, increment);
    row.append(label, controls);
    cartItems.append(row);
  });
}

function updateQuantity(name, change) {
  const item = cart.get(name);
  if (!item) return;
  item.quantity = Math.min(6, Math.max(0, item.quantity + change));
  if (item.quantity < 0.5) cart.delete(name);
  renderCart();
}

document.querySelectorAll(".add-button").forEach((button) => {
  button.addEventListener("click", () => {
    const card = button.closest(".product-card");
    const name = card.dataset.name;
    const selectedMeters = Number(card.querySelector(".meter-control select").value);
    const item = cart.get(name);
    if (item) item.quantity = Math.min(6, item.quantity + selectedMeters);
    else cart.set(name, { quantity: selectedMeters });
    renderCart();
    button.classList.add("added");
    window.setTimeout(() => button.classList.remove("added"), 550);
    cartCount.classList.remove("bump");
    void cartCount.offsetWidth;
    cartCount.classList.add("bump");
    cartToast.classList.add("visible");
    window.clearTimeout(cartToast.hideTimer);
    cartToast.hideTimer = window.setTimeout(() => cartToast.classList.remove("visible"), 2200);
    cartDialog.showModal();
  });
});

document.querySelector("[data-open-cart]").addEventListener("click", () => cartDialog.showModal());
document.querySelector(".close-cart").addEventListener("click", () => cartDialog.close());
cartDialog.addEventListener("click", (event) => {
  if (event.target === cartDialog) cartDialog.close();
});

document.querySelector(".order-form").addEventListener("submit", (event) => {
  event.preventDefault();
  if (cart.size === 0) return;
  const formData = new FormData(event.currentTarget);
  const lines = [...cart].map(([name, item]) => `- ${name} (${formatMeters(item.quantity)} m)`);
  const details = String(formData.get("details") || "").trim();
  const message = [
    "Bonjour FAKIRA ! Je souhaite commander :",
    ...lines,
    "",
    `Prénom : ${formData.get("name")}`,
    `Ville / quartier : ${formData.get("location")}`,
    ...(details ? [`Précisions : ${details}`] : []),
    "",
    "Pouvez-vous me confirmer le prix et la disponibilité ?",
  ].join("\n");
  window.open(`https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
});

menuToggle.addEventListener("click", () => {
  const isOpen = mainNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Fermer le menu" : "Ouvrir le menu");
});

mainNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    mainNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Ouvrir le menu");
  });
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape" || !mainNav.classList.contains("open")) return;
  mainNav.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Ouvrir le menu");
  menuToggle.focus();
});

renderCart();
