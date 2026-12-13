const products = {
  jacket: { name: "Y2K Tech Work Jacket", price: 299000, image: "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=300&q=80" },
  sweater: { name: "Retro Y2K Sweater", price: 249000, image: "image/image/image/y2k-knit-sweater.jpg" },
  hoodie: { name: "Y2K Cotton Embroidered Zip Hoodie", price: 279000, image: "image/image/image/y2k-cotton-embroidered-zip-hoodie.jpg" },
  varsity: { name: "Y2K Varsity Jacket", price: 329000, image: "image/image/image/varsity-gothic-print.jpg" },
  "utility-jacket": { name: "Cyber Utility Jacket", price: 319000, image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=300&q=80" },
  "knit-sweater": { name: "Chrome Knit Sweater", price: 259000, image: "image/image/image/y2k-knit-sweater-print.jpg" },
  "classic-sweatshirt": { name: "Classic Crewneck Sweatshirt", price: 289000, image: "image/image/image/y2k-distressed-knit-sweater.jpg" },
  "neo-varsity": { name: "Neo Varsity Jacket", price: 349000, image: "image/image/image/varsity-vintage-redskins.jpg" },
  "racer-jacket": { name: "Retro Racer Jacket", price: 339000, image: "https://images.unsplash.com/photo-1544022613-e87ca75a784a?auto=format&fit=crop&w=300&q=80" },
  "pixel-knit": { name: "Pixel Knit Pullover", price: 269000, image: "image/image/image/y2k-sweatshirt.webp" },
  "layering-set": { name: "Streetwear Layering Set", price: 299000, image: "https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?auto=format&fit=crop&w=300&q=80" },
  "y2k-hoodie": { name: "Y2K Hoodie", price: 250000, image: "image/image/image/y2k-hoodie-oversize.jpg" },
  "varsity-00": { name: "Varsity 00 Jacket", price: 359000, image: "image/image/image/varsity-cny-y2k.jpg" }
};

const storageKeys = { cart: "workjaket-cart", wishlist: "workjaket-wishlist", newsletter: "workjaket-newsletter" };
const toast = document.querySelector(".toast");
const cartDrawer = document.querySelector(".cart-drawer");
const drawerBackdrop = document.querySelector(".drawer-backdrop");
const cartItems = document.querySelector(".cart-items");
let toastTimer;
let cart = readStorage(storageKeys.cart, {});
let wishlist = readStorage(storageKeys.wishlist, []);

if (!cart || Array.isArray(cart) || typeof cart !== "object") cart = {};
if (!Array.isArray(wishlist)) wishlist = [];
cart = Object.fromEntries(Object.entries(cart).filter(([id, quantity]) => {
  return Object.prototype.hasOwnProperty.call(products, id) && Number.isInteger(quantity) && quantity > 0;
}));
wishlist = [...new Set(wishlist.filter((id) => Object.prototype.hasOwnProperty.call(products, id)))];

function readStorage(key, fallback) {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : fallback;
  } catch (error) {
    console.error(`FOURCLOV: gagal membaca ${key} dari localStorage.`, error);
    return fallback;
  }
}

function saveStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error(`FOURCLOV: gagal menyimpan ${key} ke localStorage.`, error);
    return false;
  }
}

function showToast(message) {
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2800);
}

function formatPrice(price) {
  return `Rp${price.toLocaleString("id-ID")}`;
}

function updateCart() {
  const quantity = Object.values(cart).reduce((total, count) => total + count, 0);
  document.querySelectorAll(".cart-count").forEach((counter) => {
    counter.textContent = quantity;
  });

  if (cartDrawer && cartItems) {
    const subtotal = Object.entries(cart).reduce((total, [id, count]) => {
      return total + products[id].price * count;
    }, 0);
    const drawerCount = document.querySelector(".drawer-count");
    const subtotalLabel = document.querySelector(".cart-subtotal strong");
    const checkoutButton = document.querySelector(".checkout-button");
    if (drawerCount) drawerCount.textContent = `[ ${quantity} ]`;
    if (subtotalLabel) subtotalLabel.textContent = formatPrice(subtotal);
    if (checkoutButton) checkoutButton.disabled = quantity === 0;
    cartDrawer.classList.toggle("is-empty", quantity === 0);
    cartItems.innerHTML = Object.entries(cart).map(([id, count]) => {
      const product = products[id];
      return `<article class="cart-item">
        <img src="${product.image}" alt="${product.name}">
        <div><h3>${product.name}</h3><p>${formatPrice(product.price)}</p>
          <div class="quantity-control">
            <button type="button" data-quantity="-1" data-id="${id}" aria-label="Kurangi jumlah ${product.name}">−</button>
            <span>${count}</span>
            <button type="button" data-quantity="1" data-id="${id}" aria-label="Tambah jumlah ${product.name}">+</button>
          </div>
        </div>
        <button class="remove-item" type="button" data-remove="${id}" aria-label="Hapus ${product.name}"><i class="fa-solid fa-trash-can"></i></button>
      </article>`;
    }).join("");
  }

  if (!saveStorage(storageKeys.cart, cart)) {
    showToast("Penyimpanan browser tidak tersedia. Perubahan keranjang mungkin tidak tersimpan.");
  }
}

function openCart() {
  if (!cartDrawer || !drawerBackdrop) return;
  cartDrawer.classList.add("is-open");
  cartDrawer.setAttribute("aria-hidden", "false");
  drawerBackdrop.hidden = false;
  document.body.classList.add("drawer-open");
  document.querySelector(".close-cart")?.focus();
}

function closeCart() {
  if (!cartDrawer || !drawerBackdrop) return;
  cartDrawer.classList.remove("is-open");
  cartDrawer.setAttribute("aria-hidden", "true");
  drawerBackdrop.hidden = true;
  document.body.classList.remove("drawer-open");
}

function updateWishlistButtons() {
  document.querySelectorAll("[data-wishlist]").forEach((button) => {
    const active = wishlist.includes(button.dataset.wishlist);
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
    const icon = button.querySelector("i");
    if (icon) icon.className = active ? "fa-solid fa-heart" : "fa-regular fa-heart";
  });
}

function applyFilters() {
  const cards = document.querySelectorAll(".product-card[data-category]");
  if (!cards.length) return;

  const activeFilter = document.querySelector(".filter-chip.is-active")?.dataset.filter || "all";
  const searchTerm = document.querySelector("#product-search")?.value.trim().toLowerCase() || "";
  const priceFilter = document.querySelector("#price-filter")?.value || "all";
  let visibleCount = 0;

  cards.forEach((card) => {
    const price = Number(card.dataset.price);
    const matchesCategory = activeFilter === "all" || card.dataset.category === activeFilter;
    const matchesSearch = card.dataset.name.toLowerCase().includes(searchTerm);
    const matchesPrice = card.dataset.availability === "sold-out" || priceFilter === "all" || (priceFilter === "under300" ? price < 300000 : price >= 300000);
    card.hidden = !matchesCategory || !matchesSearch || !matchesPrice;
    if (!card.hidden) visibleCount += 1;
  });

  const emptyMessage = document.querySelector(".empty-search");
  const status = document.querySelector(".search-status");
  if (emptyMessage) emptyMessage.hidden = visibleCount !== 0;
  if (status) status.textContent = searchTerm ? `${visibleCount} produk ditemukan untuk “${searchTerm}”.` : "";
}

document.querySelectorAll(".add-cart").forEach((button) => {
  button.addEventListener("click", () => {
    const id = button.dataset.product;
    if (!Object.prototype.hasOwnProperty.call(products, id)) {
      console.error(`FOURCLOV: produk dengan ID "${id}" tidak ditemukan.`);
      showToast("Produk tidak tersedia. Silakan muat ulang halaman.");
      return;
    }
    cart[id] = (cart[id] || 0) + 1;
    updateCart();
    showToast(`${products[id].name} ditambahkan ke keranjang.`);
  });
});

document.querySelectorAll("[data-wishlist]").forEach((button) => {
  button.addEventListener("click", () => {
    const id = button.dataset.wishlist;
    wishlist = wishlist.includes(id) ? wishlist.filter((item) => item !== id) : [...wishlist, id];
    const saved = saveStorage(storageKeys.wishlist, wishlist);
    updateWishlistButtons();
    showToast(saved
      ? (wishlist.includes(id) ? "Produk ditambahkan ke wishlist." : "Produk dihapus dari wishlist.")
      : "Wishlist berubah, tetapi tidak dapat disimpan di browser ini.");
  });
});

document.querySelectorAll(".filter-chip").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelector(".filter-chip.is-active")?.classList.remove("is-active");
    button.classList.add("is-active");
    applyFilters();
  });
});

document.querySelector("#product-search")?.addEventListener("input", applyFilters);
document.querySelector("#price-filter")?.addEventListener("change", applyFilters);
document.querySelector(".cart-trigger")?.addEventListener("click", openCart);
document.querySelector(".close-cart")?.addEventListener("click", closeCart);
document.querySelector(".continue-shopping")?.addEventListener("click", closeCart);
drawerBackdrop?.addEventListener("click", closeCart);

cartItems?.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof Element)) return;
  const quantityButton = target.closest("[data-quantity]");
  const removeButton = target.closest("[data-remove]");
  if (quantityButton) {
    const { id } = quantityButton.dataset;
    if (!id || !Object.prototype.hasOwnProperty.call(products, id)) return;
    cart[id] = (cart[id] || 0) + Number(quantityButton.dataset.quantity);
    if (cart[id] <= 0) delete cart[id];
    updateCart();
  }
  if (removeButton) {
    delete cart[removeButton.dataset.remove];
    updateCart();
    showToast("Produk dihapus dari keranjang.");
  }
});

document.querySelector(".checkout-button")?.addEventListener("click", () => {
  const orderLines = Object.entries(cart).filter(([id, count]) => products[id] && count > 0);
  if (!orderLines.length) return;
  const subtotal = orderLines.reduce((total, [id, count]) => total + products[id].price * count, 0);
  const message = [
    "Halo FOURCLOV, saya ingin checkout:",
    ...orderLines.map(([id, count]) => `- ${products[id].name} x${count} (${formatPrice(products[id].price * count)})`),
    `Subtotal: ${formatPrice(subtotal)}`
  ].join("\n");
  window.open(`https://wa.me/6288216468518?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
});

const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector(".main-nav");
menuToggle?.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Buka navigasi" : "Tutup navigasi");
  const icon = menuToggle.querySelector("i");
  if (icon) icon.className = isOpen ? "fa-solid fa-bars" : "fa-solid fa-xmark";
  mainNav?.classList.toggle("is-open", !isOpen);
});
mainNav?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    menuToggle?.setAttribute("aria-expanded", "false");
    menuToggle?.setAttribute("aria-label", "Buka navigasi");
    const icon = menuToggle?.querySelector("i");
    if (icon) icon.className = "fa-solid fa-bars";
    mainNav.classList.remove("is-open");
  });
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && cartDrawer?.classList.contains("is-open")) closeCart();
});

document.querySelector("#contact-form")?.addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const formData = new FormData(form);
  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").trim();
  const type = String(formData.get("type") || "Komentar");
  const messageDetails = [`Halo FOURCLOV, saya ${name}.`, email && `Email: ${email}`, `Jenis pesan: ${type}.`]
    .filter(Boolean)
    .join("\n");
  const message = `${messageDetails}\n\n${formData.get("message")}`;
  const feedback = form.querySelector(".form-feedback");
  const whatsappWindow = window.open(`https://wa.me/6288216468518?text=${encodeURIComponent(message)}`, "_blank");
  if (whatsappWindow) {
    whatsappWindow.opener = null;
    feedback.textContent = "Pesan WhatsApp siap dikirim di tab baru.";
    form.reset();
  } else {
    feedback.textContent = "Tab WhatsApp tidak dapat dibuka. Hubungi kami langsung melalui tautan WhatsApp.";
  }
});

document.querySelectorAll("#newsletter-form").forEach((form) => {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const email = new FormData(form).get("newsletter-email").trim().toLowerCase();
    const feedback = form.querySelector(".newsletter-feedback");
    const subscribers = readStorage(storageKeys.newsletter, []);
    if (!Array.isArray(subscribers)) {
      feedback.textContent = "Data newsletter tidak dapat dibaca. Coba muat ulang halaman.";
      return;
    }
    if (subscribers.includes(email)) {
      feedback.textContent = "Email ini sudah terdaftar.";
      return;
    }
    subscribers.push(email);
    if (!saveStorage(storageKeys.newsletter, subscribers)) {
      feedback.textContent = "Pendaftaran tidak dapat disimpan di browser ini.";
      return;
    }
    feedback.textContent = "You're in. Welcome to the frequency.";
    form.reset();
  });
});

updateCart();
updateWishlistButtons();
applyFilters();
