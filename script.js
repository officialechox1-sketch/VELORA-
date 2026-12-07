
document.addEventListener("DOMContentLoaded", () => {

  // ==========================================
  // VELORA - PREMIUM FASHION STORE
  // Demo Website 02 by ECHOX
  // ==========================================

  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => document.querySelectorAll(selector);

  // ==========================================
  // PRODUCT DATABASE
  // ==========================================

  const products = [
    {
      id: 1,
      name: "Classic Oversized Shirt",
      category: "men",
      price: 1499,
      oldPrice: 1999,
      image: "product-1.jpg",
      description: "A refined oversized shirt designed for effortless everyday style.",
      badge: "Bestseller"
    },
    {
      id: 2,
      name: "Urban Casual Jacket",
      category: "men",
      price: 2499,
      oldPrice: 2999,
      image: "product-2.jpg",
      description: "A contemporary jacket that combines comfort and modern street style.",
      badge: "New"
    },
    {
      id: 3,
      name: "Premium Essential T-Shirt",
      category: "men",
      price: 899,
      oldPrice: 1199,
      image: "product-3.jpg",
      description: "A comfortable premium essential for your everyday wardrobe.",
      badge: ""
    },
    {
      id: 4,
      name: "Elegant Women's Dress",
      category: "women",
      price: 2199,
      oldPrice: 2699,
      image: "product-4.jpg",
      description: "An elegant dress with a timeless silhouette for special occasions.",
      badge: "Popular"
    },
    {
      id: 5,
      name: "Minimal Beige Outfit",
      category: "women",
      price: 1899,
      oldPrice: 2399,
      image: "product-5.jpg",
      description: "A sophisticated neutral outfit for effortless modern elegance.",
      badge: ""
    },
    {
      id: 6,
      name: "Women's Premium Jacket",
      category: "women",
      price: 2799,
      oldPrice: 3299,
      image: "product-6.jpg",
      description: "A statement jacket with a polished contemporary finish.",
      badge: "New"
    },
    {
      id: 7,
      name: "Kids Everyday Outfit",
      category: "kids",
      price: 999,
      oldPrice: 1299,
      image: "product-7.jpg",
      description: "A comfortable and stylish outfit for little adventures.",
      badge: ""
    },
    {
      id: 8,
      name: "Kids Casual Collection",
      category: "kids",
      price: 1199,
      oldPrice: 1499,
      image: "product-8.jpg",
      description: "Playful everyday fashion designed with comfort in mind.",
      badge: "Popular"
    },
    {
      id: 9,
      name: "Kids Premium Wear",
      category: "kids",
      price: 1599,
      oldPrice: 1999,
      image: "product-9.jpg",
      description: "A smart and versatile outfit for memorable little moments.",
      badge: ""
    }
  ];

  // ==========================================
  // LOCAL STORAGE
  // ==========================================

  const STORAGE_KEYS = {
    cart: "velora_cart",
    wishlist: "velora_wishlist",
    orders: "velora_orders",
    newsletter: "velora_newsletter"
  };

  function loadStorage(key, fallback) {
    try {
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : fallback;
    } catch (error) {
      console.warn("Storage could not be read:", key);
      return fallback;
    }
  }

  function saveStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.warn("Storage could not be saved:", key);
      showToast("Storage unavailable in this browser");
    }
  }

  let cart = loadStorage(STORAGE_KEYS.cart, []);
  let wishlist = loadStorage(STORAGE_KEYS.wishlist, []);
  let orders = loadStorage(STORAGE_KEYS.orders, []);
  let activeCategory = "all";
  let searchTerm = "";
  let currentProduct = null;

  if (!Array.isArray(cart)) cart = [];
  if (!Array.isArray(wishlist)) wishlist = [];
  if (!Array.isArray(orders)) orders = [];

  // Keep only valid products and quantities
  cart = cart.filter(item =>
    products.some(product => product.id === Number(item.id)) &&
    Number.isFinite(Number(item.quantity)) &&
    Number(item.quantity) > 0
  );

  wishlist = wishlist
    .map(Number)
    .filter(id => products.some(product => product.id === id));

  // ==========================================
  // HELPER FUNCTIONS
  // ==========================================

  function formatPrice(price) {
    return "₹" + Number(price).toLocaleString("en-IN");
  }

  function getProduct(id) {
    return products.find(product => product.id === Number(id));
  }

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[char]);
  }

  function saveCart() {
    saveStorage(STORAGE_KEYS.cart, cart);
  }

  function saveWishlist() {
    saveStorage(STORAGE_KEYS.wishlist, wishlist);
  }

  function getCartCount() {
    return cart.reduce((total, item) => total + item.quantity, 0);
  }

  function getCartTotal() {
    return cart.reduce((total, item) => {
      const product = getProduct(item.id);
      return total + (product ? product.price * item.quantity : 0);
    }, 0);
  }

  // ==========================================
  // TOAST NOTIFICATIONS
  // ==========================================

  let toastTimeout;

  function showToast(message) {
    const toast = $("#toast");
    const toastMessage = $("#toastMessage");

    if (!toast || !toastMessage) return;

    toastMessage.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimeout);

    toastTimeout = setTimeout(() => {
      toast.classList.remove("show");
    }, 2500);
  }

  // ==========================================
  // PRODUCT DISPLAY
  // ==========================================

  const productGrid = $("#productGrid");

  function renderProducts() {
    if (!productGrid) return;

    let filteredProducts = [...products];

    if (activeCategory !== "all") {
      filteredProducts = filteredProducts.filter(
        product => product.category === activeCategory
      );
    }

    if (searchTerm) {
      filteredProducts = filteredProducts.filter(product =>
        product.name.toLowerCase().includes(searchTerm) ||
        product.category.toLowerCase().includes(searchTerm)
      );
    }

    const sortSelect = $("#sortSelect");
    const sortValue = sortSelect ? sortSelect.value : "default";

    if (sortValue === "low-high") {
      filteredProducts.sort((a, b) => a.price - b.price);
    } else if (sortValue === "high-low") {
      filteredProducts.sort((a, b) => b.price - a.price);
    } else if (sortValue === "name") {
      filteredProducts.sort((a, b) => a.name.localeCompare(b.name));
    }

    if (filteredProducts.length === 0) {
      productGrid.innerHTML = `
        <div class="empty-products">
          <i class="fa-solid fa-magnifying-glass"></i>
          <h3>No products found</h3>
          <p>Try another search or category.</p>
        </div>
      `;
      return;
    }

    productGrid.innerHTML = filteredProducts.map(product => `
      <article class="product-card" data-id="${product.id}">

        <div class="product-image">

          <img
            src="${product.image}"
            alt="${escapeHTML(product.name)}"
            loading="lazy"
          >

          ${product.badge ? `
            <span class="product-badge">
              ${escapeHTML(product.badge)}
            </span>
          ` : ""}

          <button
            class="wishlist-btn ${wishlist.includes(product.id) ? "active" : ""}"
            data-wishlist="${product.id}"
            aria-label="Add ${escapeHTML(product.name)} to wishlist"
          >
            <i class="${wishlist.includes(product.id) ? "fa-solid" : "fa-regular"} fa-heart"></i>
          </button>

          <button
            class="quick-add-btn"
            data-add="${product.id}"
          >
            <i class="fa-solid fa-bag-shopping"></i>
            Add to Bag
          </button>

        </div>

        <div class="product-info">

          <span class="product-category">
            ${escapeHTML(product.category)}
          </span>

          <h3 class="product-name">
            ${escapeHTML(product.name)}
          </h3>

          <div class="product-price">
            <strong>${formatPrice(product.price)}</strong>
            <del>${formatPrice(product.oldPrice)}</del>
          </div>

        </div>

      </article>
    `).join("");
  }

  // ==========================================
  // CATEGORY FILTERS
  // ==========================================

  $$(".filter-btn").forEach(button => {
    button.addEventListener("click", () => {
      $$(".filter-btn").forEach(btn => btn.classList.remove("active"));

      button.classList.add("active");
      activeCategory = button.dataset.category || "all";

      renderProducts();
    });
  });

  // Collection cards also filter the shop
  $$(".collection-card").forEach(card => {
    card.addEventListener("click", () => {
      const category = card.dataset.category;

      if (category) {
        activeCategory = category;

        $$(".filter-btn").forEach(btn => {
          btn.classList.toggle(
            "active",
            btn.dataset.category === category
          );
        });

        renderProducts();
      }
    });
  });

  // ==========================================
  // PRODUCT SORTING
  // ==========================================

  if ($("#sortSelect")) {
    $("#sortSelect").addEventListener("change", renderProducts);
  }

  // ==========================================
  // SEARCH
  // ==========================================

  const searchPanel = $("#searchPanel");
  const searchInput = $("#searchInput");

  if ($("#searchToggle")) {
    $("#searchToggle").addEventListener("click", () => {
      if (!searchPanel) return;

      searchPanel.classList.toggle("active");

      if (searchPanel.classList.contains("active")) {
        searchInput?.focus();
      }
    });
  }

  if ($("#searchClose")) {
    $("#searchClose").addEventListener("click", () => {
      searchPanel?.classList.remove("active");

      if (searchInput) {
        searchInput.value = "";
        searchTerm = "";
        renderProducts();
      }
    });
  }

  if (searchInput) {
    searchInput.addEventListener("input", () => {
      searchTerm = searchInput.value.trim().toLowerCase();
      renderProducts();

      if ($("#shop")) {
        $("#shop").scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  }

  // ==========================================
  // WISHLIST
  // ==========================================

  function toggleWishlist(id) {
    id = Number(id);

    if (!getProduct(id)) return;

    if (wishlist.includes(id)) {
      wishlist = wishlist.filter(item => item !== id);
      showToast("Removed from wishlist");
    } else {
      wishlist.push(id);
      showToast("Added to wishlist");
    }

    saveWishlist();
    updateHeaderCounts();
    renderProducts();
    renderWishlist();
  }

  function renderWishlist() {
    const container = $("#wishlistItems");
    if (!container) return;

    const items = wishlist
      .map(id => getProduct(id))
      .filter(Boolean);

    if (items.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <i class="fa-regular fa-heart"></i>
          <h3>Your wishlist is empty</h3>
          <p>Save your favourite fashion pieces here.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = items.map(product => `
      <div class="cart-item wishlist-item">

        <img src="${product.image}" alt="${escapeHTML(product.name)}">

        <div class="cart-item-info">
          <h3>${escapeHTML(product.name)}</h3>
          <strong>${formatPrice(product.price)}</strong>

          <button
            class="wishlist-add-cart"
            data-wishlist-add="${product.id}"
          >
            Add to Bag
          </button>

          <button
            class="remove-wishlist"
            data-remove-wishlist="${product.id}"
          >
            Remove
          </button>
        </div>

      </div>
    `).join("");
  }

  // ==========================================
  // CART
  // ==========================================

  function addToCart(id) {
    id = Number(id);

    const product = getProduct(id);
    if (!product) return;

    const existing = cart.find(item => item.id === id);

    if (existing) {
      existing.quantity += 1;
    } else {
      cart.push({
        id,
        quantity: 1
      });
    }

    saveCart();
    renderCart();
    updateHeaderCounts();

    showToast("Added to shopping bag");
  }

  function removeFromCart(id) {
    cart = cart.filter(item => item.id !== Number(id));

    saveCart();
    renderCart();
    updateHeaderCounts();

    showToast("Product removed");
  }

  function changeQuantity(id, change) {
    const item = cart.find(item => item.id === Number(id));

    if (!item) return;

    item.quantity += change;

    if (item.quantity <= 0) {
      removeFromCart(id);
      return;
    }

    saveCart();
    renderCart();
    updateHeaderCounts();
  }

  function renderCart() {
    const container = $("#cartItems");
    if (!container) return;

    if (cart.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <i class="fa-solid fa-bag-shopping"></i>
          <h3>Your bag is empty</h3>
          <p>Discover something you love.</p>
        </div>
      `;
    } else {
      container.innerHTML = cart.map(item => {
        const product = getProduct(item.id);

        if (!product) return "";

        return `
          <div class="cart-item">

            <img
              src="${product.image}"
              alt="${escapeHTML(product.name)}"
            >

            <div class="cart-item-info">

              <h3>${escapeHTML(product.name)}</h3>

              <strong>${formatPrice(product.price)}</strong>

              <div class="quantity-controls">

                <button
                  data-decrease="${product.id}"
                  aria-label="Decrease quantity"
                >−</button>

                <span>${item.quantity}</span>

                <button
                  data-increase="${product.id}"
                  aria-label="Increase quantity"
                >+</button>

              </div>

              <button
                class="remove-cart-item"
                data-remove-cart="${product.id}"
              >
                Remove
              </button>

            </div>

          </div>
        `;
      }).join("");
    }

    const total = getCartTotal();

    if ($("#cartTotal")) {
      $("#cartTotal").textContent = formatPrice(total);
    }

    if ($("#checkoutTotal")) {
      $("#checkoutTotal").textContent = formatPrice(total);
    }

    const checkoutBtn = $("#checkoutBtn");

    if (checkoutBtn) {
      checkoutBtn.disabled = cart.length === 0;
    }
  }

  // ==========================================
  // HEADER COUNTS
  // ==========================================

  function updateHeaderCounts() {
    if ($("#cartCount")) {
      $("#cartCount").textContent = getCartCount();
    }

    if ($("#wishlistCount")) {
      $("#wishlistCount").textContent = wishlist.length;
    }
  }

  // ==========================================
  // PRODUCT MODAL
  // ==========================================

  function openProductModal(id) {
    const product = getProduct(id);
    const modal = $("#productModal");
    const content = $("#productModalContent");

    if (!product || !modal || !content) return;

    currentProduct = product.id;

    content.innerHTML = `
      <div class="product-modal-layout">

        <div class="product-modal-image">
          <img
            src="${product.image}"
            alt="${escapeHTML(product.name)}"
          >
        </div>

        <div class="product-modal-info">

          <span class="section-subtitle">
            ${escapeHTML(product.category)}
          </span>

          <h2>${escapeHTML(product.name)}</h2>

          <div class="product-modal-price">
            <strong>${formatPrice(product.price)}</strong>
            <del>${formatPrice(product.oldPrice)}</del>
          </div>

          <p>${escapeHTML(product.description)}</p>

          <div class="product-modal-actions">

            <button
              class="btn btn-primary"
              data-modal-add="${product.id}"
            >
              <i class="fa-solid fa-bag-shopping"></i>
              Add to Bag
            </button>

            <button
              class="modal-wishlist-btn"
              data-modal-wishlist="${product.id}"
            >
              <i class="${wishlist.includes(product.id) ? "fa-solid" : "fa-regular"} fa-heart"></i>
              Wishlist
            </button>

          </div>

        </div>

      </div>
    `;

    modal.classList.add("active");
    document.body.classList.add("modal-open");
  }

  function closeProductModal() {
    $("#productModal")?.classList.remove("active");
    document.body.classList.remove("modal-open");
    currentProduct = null;
  }

  if ($("#modalClose")) {
    $("#modalClose").addEventListener("click", closeProductModal);
  }

  if ($("#productModal")) {
    $("#productModal").addEventListener("click", event => {
      if (event.target === $("#productModal")) {
        closeProductModal();
      }
    });
  }

  // ==========================================
  // DRAWERS
  // ==========================================

  function updateOverlay() {
    const cartOpen = $("#cartDrawer")?.classList.contains("active");
    const wishlistOpen = $("#wishlistDrawer")?.classList.contains("active");
    const menuOpen = $("#navbar")?.classList.contains("active");

    $("#drawerOverlay")?.classList.toggle(
      "active",
      Boolean(cartOpen || wishlistOpen || menuOpen)
    );

    document.body.classList.toggle(
      "drawer-open",
      Boolean(cartOpen || wishlistOpen || menuOpen)
    );
  }

  function closeDrawers() {
    $("#cartDrawer")?.classList.remove("active");
    $("#wishlistDrawer")?.classList.remove("active");
    $("#navbar")?.classList.remove("active");
    updateOverlay();
  }

  function openCart() {
    $("#wishlistDrawer")?.classList.remove("active");
    $("#cartDrawer")?.classList.add("active");
    $("#navbar")?.classList.remove("active");
    updateOverlay();
  }

  function openWishlist() {
    $("#cartDrawer")?.classList.remove("active");
    $("#wishlistDrawer")?.classList.add("active");
    $("#navbar")?.classList.remove("active");
    updateOverlay();
  }

  $("#cartToggle")?.addEventListener("click", openCart);
  $("#wishlistToggle")?.addEventListener("click", openWishlist);

  $("#cartClose")?.addEventListener("click", closeDrawers);
  $("#wishlistClose")?.addEventListener("click", closeDrawers);
  $("#drawerOverlay")?.addEventListener("click", closeDrawers);

  // ==========================================
  // MOBILE NAVIGATION
  // ==========================================

  $("#menuToggle")?.addEventListener("click", () => {
    $("#cartDrawer")?.classList.remove("active");
    $("#wishlistDrawer")?.classList.remove("active");

    $("#navbar")?.classList.toggle("active");
    updateOverlay();
  });

  $$("#navbar a").forEach(link => {
    link.addEventListener("click", () => {
      $("#navbar")?.classList.remove("active");
      updateOverlay();
    });
  });

  // ==========================================
  // CHECKOUT
  // ==========================================

  function openCheckout() {
    if (cart.length === 0) {
      showToast("Your shopping bag is empty");
      return;
    }

    closeDrawers();
    renderCart();

    $("#checkoutModal")?.classList.add("active");
    document.body.classList.add("modal-open");
  }

  function closeCheckout() {
    $("#checkoutModal")?.classList.remove("active");
    document.body.classList.remove("modal-open");
  }

  $("#checkoutBtn")?.addEventListener("click", openCheckout);
  $("#checkoutClose")?.addEventListener("click", closeCheckout);

  $("#checkoutModal")?.addEventListener("click", event => {
    if (event.target === $("#checkoutModal")) {
      closeCheckout();
    }
  });

  $("#checkoutForm")?.addEventListener("submit", event => {
    event.preventDefault();

    if (cart.length === 0) {
      showToast("Your shopping bag is empty");
      closeCheckout();
      return;
    }

    const name = $("#customerName").value.trim();
    const email = $("#customerEmail").value.trim();
    const phone = $("#customerPhone").value.trim();
    const address = $("#customerAddress").value.trim();

    if (!name || !email || !phone || !address) {
      showToast("Please complete all fields");
      return;
    }

    const order = {
      orderId: "VEL" + Date.now(),
      customer: {
        name,
        email,
        phone,
        address
      },
      items: cart.map(item => ({
        id: item.id,
        quantity: item.quantity
      })),
      total: getCartTotal(),
      date: new Date().toISOString(),
      status: "Demo Order"
    };

    orders.push(order);
    saveStorage(STORAGE_KEYS.orders, orders);

    cart = [];
    saveCart();

    renderCart();
    updateHeaderCounts();

    $("#checkoutForm").reset();
    closeCheckout();

    showToast("Demo order placed successfully!");

    setTimeout(() => {
      alert(
        "Thank you, " + name + "!\n\n" +
        "Your demo order has been recorded.\n" +
        "Order ID: " + order.orderId + "\n" +
        "Total: " + formatPrice(order.total) + "\n\n" +
        "This is a demonstration. No real order or payment was processed."
      );
    }, 300);
  });

  // ==========================================
  // NEWSLETTER
  // ==========================================

  $("#newsletterForm")?.addEventListener("submit", event => {
    event.preventDefault();

    const input = $("#newsletterEmail");
    const email = input.value.trim().toLowerCase();

    if (!email) return;

    const subscriptions = loadStorage(
      STORAGE_KEYS.newsletter,
      []
    );

    if (!Array.isArray(subscriptions)) {
      showToast("Unable to save subscription");
      return;
    }

    if (subscriptions.includes(email)) {
      showToast("You are already subscribed!");
      return;
    }

    subscriptions.push(email);

    saveStorage(STORAGE_KEYS.newsletter, subscriptions);

    input.value = "";

    showToast("Welcome to the VELORA Circle!");
  });

  // ==========================================
  // GLOBAL CLICK HANDLER
  // ==========================================

  document.addEventListener("click", event => {

    const addButton = event.target.closest("[data-add]");
    if (addButton) {
      addToCart(addButton.dataset.add);
      return;
    }

    const wishlistButton = event.target.closest("[data-wishlist]");
    if (wishlistButton) {
      toggleWishlist(wishlistButton.dataset.wishlist);
      return;
    }

    const increaseButton = event.target.closest("[data-increase]");
    if (increaseButton) {
      changeQuantity(increaseButton.dataset.increase, 1);
      return;
    }

    const decreaseButton = event.target.closest("[data-decrease]");
    if (decreaseButton) {
      changeQuantity(decreaseButton.dataset.decrease, -1);
      return;
    }

    const removeButton = event.target.closest("[data-remove-cart]");
    if (removeButton) {
      removeFromCart(removeButton.dataset.removeCart);
      return;
    }

    const removeWishlist = event.target.closest("[data-remove-wishlist]");
    if (removeWishlist) {
      toggleWishlist(removeWishlist.dataset.removeWishlist);
      return;
    }

    const wishlistAdd = event.target.closest("[data-wishlist-add]");
    if (wishlistAdd) {
      addToCart(wishlistAdd.dataset.wishlistAdd);
      return;
    }

    const modalAdd = event.target.closest("[data-modal-add]");
    if (modalAdd) {
      const id = modalAdd.dataset.modalAdd;
      closeProductModal();
      addToCart(id);
      return;
    }

    const modalWishlist = event.target.closest("[data-modal-wishlist]");
    if (modalWishlist) {
      toggleWishlist(modalWishlist.dataset.modalWishlist);

      if (currentProduct) {
        openProductModal(currentProduct);
      }
      return;
    }

    const closeDrawerButton = event.target.closest("[data-close-drawer]");
    if (closeDrawerButton) {
      closeDrawers();
      return;
    }

    // Open product details when clicking a product card
    const productCard = event.target.closest(".product-card");

    if (productCard) {
      const id = productCard.dataset.id;
      openProductModal(id);
    }

  });

  // ==========================================
  // KEYBOARD CONTROLS
  // ==========================================

  document.addEventListener("keydown", event => {

    if (event.key === "Escape") {
      closeDrawers();
      closeProductModal();
      closeCheckout();
      searchPanel?.classList.remove("active");
    }

  });

  // ==========================================
  // BACK TO TOP
  // ==========================================

  const backToTop = $("#backToTop");

  window.addEventListener("scroll", () => {

    if (backToTop) {
      backToTop.classList.toggle(
        "show",
        window.scrollY > 400
      );
    }

    $("#header")?.classList.toggle(
      "scrolled",
      window.scrollY > 50
    );

  });

  backToTop?.addEventListener("click", () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  });

  // ==========================================
  // CURRENT YEAR
  // ==========================================

  if ($("#currentYear")) {
    $("#currentYear").textContent = new Date().getFullYear();
  }

  // ==========================================
  // INITIALIZE WEBSITE
  // ==========================================

  function initializeWebsite() {
    renderProducts();
    renderCart();
    renderWishlist();
    updateHeaderCounts();
  }

  initializeWebsite();

  console.log("VELORA website initialized successfully.");

});
