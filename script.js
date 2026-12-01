"use strict";

// ATENÇÃO: troque a senha abaixo antes de publicar.
const ADMIN_PASSWORD = "admin123";
const STORAGE_KEYS = { products: "pontoPapel.products", cart: "pontoPapel.cart", whatsapp: "pontoPapel.whatsapp" };
const DEFAULT_WHATSAPP = "5531989319971";
const starterProducts = [
  { id: "starter-1", name: "Caderno Meu Lugar", category: "Cadernos", price: 42.9, description: "Um espaço todo seu para ideias, planos e rabiscos.", symbol: "✳" },
  { id: "starter-2", name: "Kit Canetas Jardim", category: "Escrita", price: 24.9, description: "Cores bonitas para deixar cada palavra especial.", symbol: "✿" },
  { id: "starter-3", name: "Planner da Semana", category: "Organização", price: 36.5, description: "Organize seus dias com leveza e um toque de cor.", symbol: "☼" },
  { id: "starter-4", name: "Bloco Boas Ideias", category: "Criatividade", price: 18.9, description: "Para aquela ideia boa que aparece de repente.", symbol: "♡" },
  { id: "starter-5", name: "Marca-páginas Flores", category: "Presentes", price: 12.5, description: "Um carinho para acompanhar a próxima leitura.", symbol: "❀" },
  { id: "starter-6", name: "Estojo Dia Feliz", category: "Organização", price: 32.9, description: "Seu material favorito sempre por perto.", symbol: "✦" },
  { id: "starter-7", name: "Cartões para Presentear", category: "Presentes", price: 16.9, description: "Palavras escritas à mão fazem toda a diferença.", symbol: "♡" },
  { id: "starter-8", name: "Aquarela Pequenos Mundos", category: "Criatividade", price: 49.9, description: "Um convite colorido para experimentar e criar.", symbol: "✿" },
];
const instagramPosts = [
  { code: "De_5EZhoGfd", caption: "Enfeites de Natal 🌲🎁☃️", image: "post-01.webp", alt: "Enfeites de Natal" },
  { code: "De_3bGsIFiN", caption: "Brilho labial 💄✨", image: "post-02.webp", alt: "Brilho labial" },
  { code: "DcjUa3WIF5G", caption: "Chapéus country 👒", image: "post-03.webp", alt: "Chapéu country" },
  { code: "DcjUOltIHCQ", caption: "Meia calça infantil - bebê", image: "post-04.webp", alt: "Meia-calça infantil para bebê" },
  { code: "DcjUBKHoHDT", caption: "Meias de bebê 🍼🩷🩵", image: "post-05.webp", alt: "Meias de bebê" },
  { code: "DcjIgvIoH_9", caption: "Fones bluetooth", image: "post-06.webp", alt: "Fones Bluetooth" },
  { code: "DcjH-L1PYGW", caption: "Limpa contato", image: "post-07.webp", alt: "Produto limpa-contato" },
  { code: "DcjHz6toFk2", caption: "Bonés 🧢", image: "post-08.webp", alt: "Bonés" },
  { code: "DcjHmgDIBd7", caption: "Boias circular 🏊🏻", image: "post-09.webp", alt: "Boias para piscina" },
  { code: "Dci-whtBikD", caption: "Cartinha de colecionador - BTS 💜", image: "post-10.webp", alt: "Cartinha colecionável do BTS" },
  { code: "Dci-fj6PpfM", caption: "Casinha de bonecas 🩷", image: "post-11.webp", alt: "Casinha de bonecas" },
  { code: "Dci8RGPnBDc", caption: "Chinelo Atlético e Cruzeiro ⚽", image: "post-12.webp", alt: "Chinelos dos times Atlético e Cruzeiro" },
];

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
const readStored = (key, fallback) => {
  try {
    const stored = localStorage.getItem(key);
    return stored === null ? fallback : JSON.parse(stored);
  } catch (error) {
    console.error(`Não foi possível ler ${key} do armazenamento local.`, error);
    return fallback;
  }
};
const writeStored = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error(`Não foi possível salvar ${key} no armazenamento local.`, error);
    showToast("Não foi possível salvar. Verifique o espaço disponível no navegador.");
    return false;
  }
};

// Sessão do administrador (funciona mesmo se o sessionStorage estiver bloqueado)
let adminSession = false;
const isAdmin = () => {
  try { return sessionStorage.getItem("pontoPapel.admin") === "true"; } catch (e) { return adminSession; }
};
const setAdmin = (on) => {
  adminSession = on;
  try { on ? sessionStorage.setItem("pontoPapel.admin", "true") : sessionStorage.removeItem("pontoPapel.admin"); } catch (e) { /* ignora */ }
};

let products = readStored(STORAGE_KEYS.products, null);
if (!Array.isArray(products)) {
  products = starterProducts;
  writeStored(STORAGE_KEYS.products, products);
}
let cart = readStored(STORAGE_KEYS.cart, []);
if (!Array.isArray(cart)) cart = [];
let activeCategory = "Todos";
let toastTimer;

const formatPrice = (value) => Number(value).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

// Retorna o WhatsApp válido (se o salvo estiver errado, usa o padrão da loja)
function getWhatsapp() {
  const saved = String(readStored(STORAGE_KEYS.whatsapp, "") || "").replace(/\D/g, "");
  if (saved.length >= 12 && saved.length <= 13) return saved;
  return DEFAULT_WHATSAPP;
}

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("show"), 2800);
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);
}

function productIllustration(background, artwork) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 340"><rect width="320" height="340" fill="${background}"/><circle cx="266" cy="58" r="44" fill="#ffffff" opacity=".28"/>${artwork}</svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

const starterProductImages = {
  "starter-1": productIllustration("#f1e4d3", `
    <ellipse cx="162" cy="286" rx="91" ry="15" fill="#714f45" opacity=".16"/>
    <g transform="rotate(-8 160 170)">
      <rect x="77" y="55" width="166" height="224" rx="12" fill="#7a342f"/>
      <rect x="88" y="63" width="148" height="207" rx="8" fill="#fffaf0"/>
      <rect x="88" y="63" width="24" height="207" rx="7" fill="#d8ad72"/>
      <path d="M132 127h78M132 147h78M132 167h63M132 187h72" stroke="#d8c8b5" stroke-width="4" stroke-linecap="round"/>
      <path d="m171 88 5 10 11 2-8 8 2 11-10-5-10 5 2-11-8-8 11-2z" fill="#bd8054"/>
    </g>`),
  "starter-2": productIllustration("#f3e7dd", `
    <ellipse cx="159" cy="286" rx="92" ry="15" fill="#714f45" opacity=".16"/>
    <g transform="rotate(-18 110 165)">
      <rect x="65" y="64" width="32" height="190" rx="15" fill="#c75f5a"/><path d="m65 86 32 0M75 64h12" stroke="#f8d7b4" stroke-width="5"/><path d="m65 241 16 24 16-24" fill="#e8c89f"/>
    </g>
    <g transform="rotate(-6 157 160)">
      <rect x="125" y="48" width="32" height="206" rx="15" fill="#6c8b75"/><path d="m125 73 32 0M135 48h12" stroke="#e9d7bd" stroke-width="5"/><path d="m125 241 16 24 16-24" fill="#d3ae7e"/>
    </g>
    <g transform="rotate(8 204 165)">
      <rect x="185" y="62" width="32" height="192" rx="15" fill="#d49b52"/><path d="m185 86 32 0M195 62h12" stroke="#f5dec0" stroke-width="5"/><path d="m185 241 16 24 16-24" fill="#e8c89f"/>
    </g>`),
  "starter-3": productIllustration("#e9e9d7", `
    <ellipse cx="162" cy="288" rx="97" ry="15" fill="#59634b" opacity=".15"/>
    <g transform="rotate(-5 160 165)">
      <rect x="63" y="72" width="194" height="202" rx="12" fill="#7b403d"/>
      <rect x="75" y="84" width="170" height="177" rx="6" fill="#fffaf0"/>
      <rect x="75" y="84" width="170" height="37" rx="6" fill="#d8a16c"/>
      <path d="M105 149v82M145 149v82M185 149v82M225 149v82M92 174h140M92 202h140" stroke="#dfd5c7" stroke-width="3"/>
      <path d="M101 70v27M131 70v27M161 70v27M191 70v27M221 70v27" stroke="#d7c6a9" stroke-width="5" stroke-linecap="round"/>
      <circle cx="125" cy="188" r="7" fill="#c87562"/><circle cx="205" cy="216" r="7" fill="#78917b"/>
    </g>`),
  "starter-4": productIllustration("#f1e4d3", `
    <ellipse cx="160" cy="286" rx="91" ry="15" fill="#714f45" opacity=".16"/>
    <g transform="rotate(7 160 170)">
      <rect x="76" y="78" width="166" height="190" rx="8" fill="#d7a47c"/>
      <rect x="68" y="68" width="166" height="190" rx="8" fill="#fffaf0"/>
      <path d="m200 68 34 34h-34z" fill="#edd8b8"/>
      <path d="M96 115h105M96 143h105M96 171h88M96 199h103" stroke="#dfd2c2" stroke-width="4" stroke-linecap="round"/>
      <path d="m144 91 5 9 10 2-8 7 2 10-9-5-9 5 2-10-8-7 10-2z" fill="#c87562"/>
    </g>`),
  "starter-5": productIllustration("#f3e7dd", `
    <ellipse cx="160" cy="286" rx="89" ry="14" fill="#714f45" opacity=".15"/>
    <g transform="rotate(-12 123 170)">
      <path d="M84 67h73v198l-36-24-37 24z" fill="#d59370"/>
      <path d="M104 93c0-15 20-18 20-2 0-16 20-13 20 2 0 15-20 27-20 27s-20-12-20-27z" fill="#fff2df"/>
      <circle cx="124" cy="156" r="8" fill="#f0c46e"/><ellipse cx="124" cy="139" rx="6" ry="11" fill="#fff2df"/><ellipse cx="124" cy="173" rx="6" ry="11" fill="#fff2df"/><ellipse cx="107" cy="156" rx="11" ry="6" fill="#fff2df"/><ellipse cx="141" cy="156" rx="11" ry="6" fill="#fff2df"/>
    </g>
    <g transform="rotate(11 203 170)">
      <path d="M170 58h67v207l-33-23-34 23z" fill="#748a72"/>
      <path d="M184 126c0-12 16-14 19-2 3-12 19-10 19 2 0 13-19 24-19 24s-19-11-19-24z" fill="#f6e8cd"/>
    </g>`),
  "starter-6": productIllustration("#e9e9d7", `
    <ellipse cx="161" cy="286" rx="94" ry="15" fill="#59634b" opacity=".16"/>
    <g transform="rotate(-7 160 165)">
      <path d="M78 157q0-39 39-39h90q35 0 35 39v67q0 31-35 31h-94q-35 0-35-31z" fill="#c7735e"/>
      <path d="M78 169h164" stroke="#743e39" stroke-width="7"/>
      <path d="M103 118v-37q0-14 14-14h28q14 0 14 14v37" fill="none" stroke="#7b403d" stroke-width="10"/>
      <rect x="145" y="163" width="26" height="13" rx="6" fill="#f4dbb8"/>
      <circle cx="111" cy="201" r="7" fill="#f4dbb8"/><circle cx="136" cy="201" r="7" fill="#f4dbb8"/><circle cx="161" cy="201" r="7" fill="#f4dbb8"/>
    </g>`),
  "starter-7": productIllustration("#f1e4d3", `
    <ellipse cx="160" cy="286" rx="93" ry="15" fill="#714f45" opacity=".15"/>
    <g transform="rotate(-9 137 166)">
      <rect x="77" y="79" width="119" height="168" rx="6" fill="#d49670"/>
      <rect x="87" y="68" width="119" height="168" rx="6" fill="#fffaf0"/>
      <path d="M111 128c0-16 22-18 24-2 2-16 24-14 24 2 0 17-24 30-24 30s-24-13-24-30z" fill="#c87562"/>
      <path d="M108 184h77" stroke="#dfd2c2" stroke-width="4" stroke-linecap="round"/>
    </g>
    <g transform="rotate(8 211 178)">
      <rect x="177" y="112" width="82" height="125" rx="5" fill="#718774"/>
      <path d="M191 150h53M191 169h53M191 188h35" stroke="#f7ead5" stroke-width="4" stroke-linecap="round"/>
      <circle cx="218" cy="130" r="8" fill="#e4bd76"/>
    </g>`),
  "starter-8": productIllustration("#e9e9d7", `
    <ellipse cx="159" cy="286" rx="94" ry="15" fill="#59634b" opacity=".15"/>
    <g transform="rotate(-6 151 172)">
      <rect x="55" y="103" width="196" height="148" rx="14" fill="#7b403d"/>
      <rect x="67" y="114" width="172" height="124" rx="9" fill="#ead7b8"/>
      <rect x="78" y="129" width="150" height="87" rx="7" fill="#fff8e9"/>
      <circle cx="104" cy="156" r="10" fill="#cf6d5f"/><circle cx="137" cy="156" r="10" fill="#d9a24e"/><circle cx="170" cy="156" r="10" fill="#7c997b"/><circle cx="203" cy="156" r="10" fill="#71859d"/>
      <circle cx="104" cy="189" r="10" fill="#bd8cbb"/><circle cx="137" cy="189" r="10" fill="#d87373"/><circle cx="170" cy="189" r="10" fill="#a2a563"/><circle cx="203" cy="189" r="10" fill="#dbb56a"/>
    </g>
    <g transform="rotate(31 237 116)">
      <rect x="226" y="53" width="18" height="174" rx="8" fill="#c77d56"/>
      <path d="m226 56 9-27 9 27" fill="#e6c39b"/>
      <path d="M226 207h18v20q-9 15-18 0z" fill="#b9a784"/>
    </g>`),
};

function productImage(product, extraClass = "") {
  const image = product.image || starterProductImages[product.id];
  if (image) return `<img class="product-image ${extraClass}" src="${escapeHtml(image)}" alt="${escapeHtml(product.name)}" loading="lazy" decoding="async">`;
  const tone = Number(String(product.id).replace(/\D/g, "").slice(-1) || 0) % 4;
  return `<div class="product-placeholder tone-${tone} ${extraClass}" role="img" aria-label="${escapeHtml(product.name)}">${escapeHtml(product.symbol || "✳")}</div>`;
}

function renderCategories() {
  const categories = ["Todos", ...new Set(products.map((product) => product.category).filter(Boolean))];
  if (activeCategory !== "Todos" && !categories.includes(activeCategory)) activeCategory = "Todos";
  $("#categoryList").innerHTML = categories.map((category) => `
    <button class="category-button ${category === activeCategory ? "active" : ""}" type="button" data-category="${escapeHtml(category)}">${escapeHtml(category)}</button>
  `).join("");
}

function renderProducts() {
  renderCategories();
  const query = $("#productSearch").value.trim().toLocaleLowerCase("pt-BR");
  const visibleProducts = products.filter((product) => {
    const matchesCategory = activeCategory === "Todos" || product.category === activeCategory;
    const matchesQuery = `${product.name} ${product.category} ${product.description || ""}`.toLocaleLowerCase("pt-BR").includes(query);
    return matchesCategory && matchesQuery;
  });
  $("#productGrid").innerHTML = visibleProducts.map((product) => `
    <article class="product-card">
      <div class="product-image-wrap">
        ${productImage(product)}
        ${product.isNew ? '<span class="product-badge">NOVIDADE</span>' : ""}
        <button class="quick-add" type="button" data-add="${escapeHtml(product.id)}" aria-label="Adicionar ${escapeHtml(product.name)} à sacola">+</button>
      </div>
      <div class="product-info">
        <span class="product-category">${escapeHtml(product.category || "Papelaria")}</span>
        <h3>${escapeHtml(product.name)}</h3>
        ${product.description ? `<p class="product-description">${escapeHtml(product.description)}</p>` : ""}
        <span class="product-price">${formatPrice(product.price)}</span>
      </div>
    </article>
  `).join("");
  $("#emptyState").hidden = visibleProducts.length > 0;
}

function renderInstagramPosts() {
  $("#instagramGrid").innerHTML = instagramPosts.map((post) => `
    <article class="instagram-card">
      <a class="instagram-image-link" href="https://www.instagram.com/p/${post.code}/" target="_blank" rel="noopener noreferrer" aria-label="Ver publicação: ${escapeHtml(post.caption)}">
        <img src="instagram/${post.image}" alt="${escapeHtml(post.alt)}" loading="lazy" decoding="async">
        <span class="instagram-overlay">Ver publicação <span>↗</span></span>
      </a>
      <div class="instagram-card-copy">
        <span class="instagram-handle">@armarinhosheknah</span>
        <p>${escapeHtml(post.caption)}</p>
        <a href="https://www.instagram.com/p/${post.code}/" target="_blank" rel="noopener noreferrer">Ver no Instagram ↗</a>
      </div>
    </article>
  `).join("");
}

function saveCart() {
  writeStored(STORAGE_KEYS.cart, cart);
  renderCart();
}

function addToCart(id) {
  const product = products.find((item) => item.id === id);
  if (!product) return;
  const existing = cart.find((item) => item.id === id);
  if (existing) existing.quantity += 1;
  else cart.push({ id, quantity: 1 });
  saveCart();
  showToast(`${product.name} adicionado à sacola!`);
}

function updateQuantity(id, amount) {
  const item = cart.find((entry) => entry.id === id);
  if (!item) return;
  item.quantity += amount;
  if (item.quantity <= 0) cart = cart.filter((entry) => entry.id !== id);
  saveCart();
}

function renderCart() {
  cart = cart.filter((entry) => products.some((product) => product.id === entry.id) && Number(entry.quantity) > 0);
  const count = cart.reduce((total, item) => total + item.quantity, 0);
  const items = cart.map((entry) => ({ ...entry, product: products.find((item) => item.id === entry.id) }));
  const subtotal = items.reduce((total, entry) => total + Number(entry.product.price) * entry.quantity, 0);
  $("#cartCount").textContent = count;
  $("#drawerItemCount").textContent = count ? `(${count})` : "";
  $("#cartSubtotal").textContent = formatPrice(subtotal);
  $("#cartEmpty").hidden = count > 0;
  $("#cartFooter").hidden = count === 0;
  $("#cartItems").innerHTML = items.map(({ product, quantity }) => `
    <div class="cart-item">
      ${productImage(product, "cart-item-image")}
      <div class="cart-item-detail">
        <h3>${escapeHtml(product.name)}</h3><span>${formatPrice(product.price)}</span>
        <div class="quantity-control">
          <button type="button" data-quantity="${escapeHtml(product.id)}" data-change="-1" aria-label="Diminuir quantidade">−</button>
          <span>${quantity}</span>
          <button type="button" data-quantity="${escapeHtml(product.id)}" data-change="1" aria-label="Aumentar quantidade">+</button>
        </div>
      </div>
      <button class="remove-item" type="button" data-remove="${escapeHtml(product.id)}" aria-label="Remover ${escapeHtml(product.name)}">×</button>
    </div>
  `).join("");
}

function openCart() {
  $("#overlay").classList.add("visible");
  $("#cartDrawer").classList.add("open");
  $("#cartDrawer").setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");
  $("#cartOpen").setAttribute("aria-expanded", "true");
}

function closeCart() {
  $("#overlay").classList.remove("visible");
  $("#cartDrawer").classList.remove("open");
  $("#cartDrawer").setAttribute("aria-hidden", "true");
  if (!$("#adminModal").classList.contains("visible")) document.body.classList.remove("modal-open");
  $("#cartOpen").setAttribute("aria-expanded", "false");
}

function openAdmin() {
  $("#adminModal").classList.add("visible");
  $("#adminModal").setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");
  if (isAdmin()) showAdminContent();
  else window.setTimeout(() => $("#adminPassword").focus(), 100);
}

function closeAdmin() {
  $("#adminModal").classList.remove("visible");
  $("#adminModal").setAttribute("aria-hidden", "true");
  if (!$("#cartDrawer").classList.contains("open")) document.body.classList.remove("modal-open");
}

function showAdminContent() {
  $("#adminLogin").hidden = true;
  $("#adminContent").hidden = false;
  $("#whatsappNumber").value = getWhatsapp();
  renderAdminProducts();
}

function renderAdminProducts() {
  $("#adminProductCount").textContent = `${products.length} ${products.length === 1 ? "item" : "itens"}`;
  $("#adminProductList").innerHTML = products.map((product) => `
    <div class="admin-product-row">
      ${productImage(product, "admin-product-image")}
      <div><strong>${escapeHtml(product.name)}</strong><small>${escapeHtml(product.category || "Papelaria")} · ${formatPrice(product.price)}</small></div>
      <button class="delete-product" type="button" data-delete="${escapeHtml(product.id)}">Excluir</button>
    </div>
  `).join("");
}

function checkout() {
  if (!cart.length) { showToast("Sua sacola está vazia."); return; }
  const phone = getWhatsapp();
  const lines = cart.map((entry) => {
    const product = products.find((item) => item.id === entry.id);
    return `• ${entry.quantity}x ${product.name} — ${formatPrice(product.price * entry.quantity)}`;
  });
  const total = cart.reduce((sum, entry) => {
    const product = products.find((item) => item.id === entry.id);
    return sum + product.price * entry.quantity;
  }, 0);
  const message = `Olá! Gostaria de fazer este pedido:\n\n${lines.join("\n")}\n\n*Total dos produtos: ${formatPrice(total)}*\n\nPodemos combinar o pagamento e a entrega?`;
  const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
  const link = document.createElement("a");
  link.href = url;
  link.target = "_blank";
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  link.remove();
}

function readImageAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Não foi possível ler a imagem selecionada."));
    reader.readAsDataURL(file);
  });
}

$("#productGrid").addEventListener("click", (event) => {
  const button = event.target.closest("[data-add]");
  if (button) addToCart(button.dataset.add);
});
$("#categoryList").addEventListener("click", (event) => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  activeCategory = button.dataset.category;
  renderProducts();
});
$("#productSearch").addEventListener("input", renderProducts);
$("#cartOpen").addEventListener("click", openCart);
$("#overlay").addEventListener("click", closeCart);
$$("[data-close]").forEach((button) => button.addEventListener("click", closeCart));
$("#keepShopping").addEventListener("click", closeCart);
$("#cartItems").addEventListener("click", (event) => {
  const quantityButton = event.target.closest("[data-quantity]");
  const removeButton = event.target.closest("[data-remove]");
  if (quantityButton) updateQuantity(quantityButton.dataset.quantity, Number(quantityButton.dataset.change));
  if (removeButton) {
    cart = cart.filter((item) => item.id !== removeButton.dataset.remove);
    saveCart();
  }
});
$("#checkoutButton").addEventListener("click", checkout);
$("#adminOpen").addEventListener("click", openAdmin);
$$("[data-close-admin]").forEach((button) => button.addEventListener("click", closeAdmin));
$("#adminModal").addEventListener("click", (event) => {
  if (event.target === $("#adminModal")) closeAdmin();
});
$("#toggleAdminPassword").addEventListener("click", () => {
  const passwordInput = $("#adminPassword");
  const shouldShowPassword = passwordInput.type === "password";
  passwordInput.type = shouldShowPassword ? "text" : "password";
  $("#toggleAdminPassword").textContent = shouldShowPassword ? "Ocultar" : "Mostrar";
  $("#toggleAdminPassword").setAttribute("aria-label", shouldShowPassword ? "Ocultar senha" : "Mostrar senha");
  $("#toggleAdminPassword").setAttribute("aria-pressed", String(shouldShowPassword));
});
$("#loginForm").addEventListener("submit", (event) => {
  event.preventDefault();
  if ($("#adminPassword").value.trim() !== ADMIN_PASSWORD) {
    showToast("Senha incorreta. Confira o que foi digitado e tente novamente.");
    $("#adminPassword").select();
    return;
  }
  setAdmin(true);
  showAdminContent();
});
$("#productForm").addEventListener("change", async (event) => {
  if (event.target.name !== "image") return;
  const file = event.target.files[0];
  if (!file) return;
  if (file.size > 2 * 1024 * 1024) {
    event.target.value = "";
    $("#imagePreview").innerHTML = "<span>Imagem maior que 2 MB. Escolha um arquivo menor.</span>";
    return;
  }
  try {
    const dataUrl = await readImageAsDataUrl(file);
    $("#imagePreview").innerHTML = `<img src="${dataUrl}" alt="Prévia da imagem selecionada">`;
  } catch (error) {
    console.error(error);
    showToast("Não foi possível abrir essa imagem.");
  }
});
$("#productForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const data = new FormData(form);
  const file = data.get("image");
  if (!(file instanceof File) || !file.size) { showToast("Selecione uma imagem para o produto."); return; }
  if (file.size > 2 * 1024 * 1024) { showToast("A imagem deve ter no máximo 2 MB."); return; }
  try {
    const image = await readImageAsDataUrl(file);
    const product = {
      id: `product-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: String(data.get("name")).trim(),
      price: Number(data.get("price")),
      category: String(data.get("category")),
      description: String(data.get("description")).trim(),
      image,
    };
    if (!product.name || !Number.isFinite(product.price) || product.price <= 0) {
      showToast("Confira o nome e o preço do produto.");
      return;
    }
    const updatedProducts = [product, ...products];
    if (!writeStored(STORAGE_KEYS.products, updatedProducts)) return;
    products = updatedProducts;
    form.reset();
    $("#imagePreview").innerHTML = "<span>Prévia da imagem</span>";
    renderProducts();
    renderAdminProducts();
    showToast("Produto adicionado ao catálogo!");
  } catch (error) {
    console.error(error);
    showToast("Não foi possível adicionar o produto.");
  }
});
$("#adminProductList").addEventListener("click", (event) => {
  const button = event.target.closest("[data-delete]");
  if (!button) return;
  const product = products.find((item) => item.id === button.dataset.delete);
  if (!product || !window.confirm(`Remover "${product.name}" do catálogo?`)) return;
  const updatedProducts = products.filter((item) => item.id !== product.id);
  if (!writeStored(STORAGE_KEYS.products, updatedProducts)) return;
  products = updatedProducts;
  cart = cart.filter((item) => item.id !== product.id);
  writeStored(STORAGE_KEYS.cart, cart);
  renderProducts();
  renderAdminProducts();
  renderCart();
  showToast("Produto removido.");
});
$("#storeSettings").addEventListener("submit", (event) => {
  event.preventDefault();
  const phone = $("#whatsappNumber").value.replace(/\D/g, "");
  if (phone.length < 12 || phone.length > 13) {
    showToast("Use o formato com país e DDD. Ex.: 5511999999999.");
    return;
  }
  if (writeStored(STORAGE_KEYS.whatsapp, phone)) showToast("WhatsApp da loja salvo!");
});
$("#logoutButton").addEventListener("click", () => {
  setAdmin(false);
  $("#adminContent").hidden = true;
  $("#adminLogin").hidden = false;
  $("#loginForm").reset();
  showToast("Você saiu do modo administrador.");
});
$("#menuToggle").addEventListener("click", () => {
  const isOpen = $("#mainNav").classList.toggle("open");
  $("#menuToggle").setAttribute("aria-expanded", String(isOpen));
  $("#menuToggle").setAttribute("aria-label", isOpen ? "Fechar menu" : "Abrir menu");
});
$$(".main-nav a").forEach((link) => link.addEventListener("click", () => {
  $("#mainNav").classList.remove("open");
  $("#menuToggle").setAttribute("aria-expanded", "false");
}));
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  closeCart();
  closeAdmin();
});

$("#currentYear").textContent = new Date().getFullYear();
renderProducts();
renderInstagramPosts();
renderCart();
