
"use strict";

// ==========================================
// 1. BOOK DATA
// ==========================================

const books = [
  {
    id: 1,
    title: "Atomic Habits",
    author: "James Clear",
    category: "Self-help",
    price: 399,
    oldPrice: 499,
    rating: 4.9,
    tag: "Bestseller",
    image: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=500&q=80"
  },
  {
    id: 2,
    title: "The Psychology of Money",
    author: "Morgan Housel",
    category: "Business",
    price: 349,
    oldPrice: 449,
    rating: 4.8,
    tag: "Popular",
    image: "https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&w=500&q=80"
  },
  {
    id: 3,
    title: "Clean Code",
    author: "Robert C. Martin",
    category: "Technology",
    price: 599,
    oldPrice: 699,
    rating: 4.9,
    tag: "Developer pick",
    image: "https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=500&q=80"
  },
  {
    id: 4,
    title: "The Alchemist",
    author: "Paulo Coelho",
    category: "Fiction",
    price: 299,
    oldPrice: 399,
    rating: 4.7,
    tag: "Reader favourite",
    image: "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=500&q=80"
  },
  {
    id: 5,
    title: "Deep Work",
    author: "Cal Newport",
    category: "Self-help",
    price: 379,
    oldPrice: 479,
    rating: 4.8,
    tag: "Recommended",
    image: "https://images.unsplash.com/photo-1495446815901-a7297e633e8d?auto=format&fit=crop&w=500&q=80"
  },
  {
    id: 6,
    title: "The Lean Startup",
    author: "Eric Ries",
    category: "Business",
    price: 429,
    oldPrice: 549,
    rating: 4.6,
    tag: "Popular",
    image: "https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=500&q=80"
  },
  {
    id: 7,
    title: "The Hobbit",
    author: "J. R. R. Tolkien",
    category: "Fiction",
    price: 329,
    oldPrice: 429,
    rating: 4.9,
    tag: "Classic",
    image: "https://images.unsplash.com/photo-1519682337058-a94d519337bc?auto=format&fit=crop&w=500&q=80"
  },
  {
    id: 8,
    title: "JavaScript: The Good Parts",
    author: "Douglas Crockford",
    category: "Technology",
    price: 499,
    oldPrice: 599,
    rating: 4.5,
    tag: "Learn to code",
    image: "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=500&q=80"
  }
];

// ==========================================
// 2. SELECT HTML ELEMENTS
// ==========================================

const bookGrid = document.getElementById("bookGrid");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const sortFilter = document.getElementById("sortFilter");
const resultsCount = document.getElementById("resultsCount");
const emptyState = document.getElementById("emptyState");

const cartDrawer = document.getElementById("cartDrawer");
const cartOverlay = document.getElementById("cartOverlay");
const cartItems = document.getElementById("cartItems");
const cartEmpty = document.getElementById("cartEmpty");
const cartSummary = document.getElementById("cartSummary");
const cartCount = document.getElementById("cartCount");

const accountModal = document.getElementById("accountModal");
const checkoutModal = document.getElementById("checkoutModal");
const confirmationModal = document.getElementById("confirmationModal");

// ==========================================
// 3. APPLICATION STATE
// ==========================================

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem("pageturner-cart") || "[]");

    if (!Array.isArray(saved)) return [];

    return saved
      .filter(item =>
        item &&
        Number.isInteger(item.id) &&
        Number.isInteger(item.quantity) &&
        item.quantity > 0 &&
        books.some(book => book.id === item.id)
      )
      .map(item => ({
        id: item.id,
        quantity: Math.min(item.quantity, 99)
      }));
  } catch {
    return [];
  }
}

let cart = loadCart();
let isRegisterMode = false;
let demoUser = null;
let toastTimeout;

// Format Indian Rupees.
const money = amount =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(amount);

// Save the cart in the current browser.
function saveCart() {
  try {
    localStorage.setItem("pageturner-cart", JSON.stringify(cart));
  } catch {
    showToast("Cart could not be saved in this browser.");
  }
}

// ==========================================
// 4. DISPLAY BOOKS
// ==========================================

function renderBooks() {
  const searchTerm = searchInput.value.trim().toLowerCase();
  const selectedCategory = categoryFilter.value;
  const selectedSort = sortFilter.value;

  let filteredBooks = books.filter(book => {
    const matchesSearch =
      book.title.toLowerCase().includes(searchTerm) ||
      book.author.toLowerCase().includes(searchTerm) ||
      book.category.toLowerCase().includes(searchTerm);

    const matchesCategory =
      selectedCategory === "All" ||
      book.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  // Sorting options.
  if (selectedSort === "low") {
    filteredBooks.sort((a, b) => a.price - b.price);
  } else if (selectedSort === "high") {
    filteredBooks.sort((a, b) => b.price - a.price);
  } else if (selectedSort === "rating") {
    filteredBooks.sort((a, b) => b.rating - a.rating);
  } else if (selectedSort === "title") {
    filteredBooks.sort((a, b) => a.title.localeCompare(b.title));
  }

  resultsCount.textContent =
    `${filteredBooks.length} book${filteredBooks.length !== 1 ? "s" : ""} found`;

  emptyState.hidden = filteredBooks.length !== 0;
  bookGrid.hidden = filteredBooks.length === 0;

  bookGrid.innerHTML = filteredBooks.map(book => `
    <article class="book-card">
      <div class="book-cover-wrap">
        <img
          class="book-cover"
          src="${book.image}"
          alt="Cover image for ${book.title}"
          loading="lazy"
          onerror="this.onerror=null;this.src='https://placehold.co/400x550/f0eee7/284d3b?text=Book';"
        >
        <span class="book-tag">${book.tag}</span>
      </div>

      <div class="book-info">
        <span class="book-category">${book.category}</span>
        <h3 class="book-title">${book.title}</h3>
        <p class="book-author">by ${book.author}</p>

        <div class="book-rating">
          ★★★★★ <span>${book.rating.toFixed(1)}</span>
        </div>

        <div class="book-bottom">
          <div>
            <span class="book-price">${money(book.price)}</span>
            <span class="book-old-price">${money(book.oldPrice)}</span>
          </div>
          <button
            class="add-btn"
            data-add="${book.id}"
            aria-label="Add ${book.title} to cart"
            title="Add to cart"
          >+</button>
        </div>
      </div>
    </article>
  `).join("");
}

// ==========================================
// 5. SEARCH, FILTER AND SORT
// ==========================================

searchInput.addEventListener("input", renderBooks);
categoryFilter.addEventListener("change", renderBooks);
sortFilter.addEventListener("change", renderBooks);

document.getElementById("clearFilters").addEventListener("click", () => {
  searchInput.value = "";
  categoryFilter.value = "All";
  sortFilter.value = "featured";
  renderBooks();
});

document.querySelectorAll(".category-card").forEach(button => {
  button.addEventListener("click", () => {
    categoryFilter.value = button.dataset.category;
    renderBooks();
    document.getElementById("books").scrollIntoView({ behavior: "smooth" });
  });
});

// ==========================================
// 6. ADD BOOKS TO CART
// ==========================================

bookGrid.addEventListener("click", event => {
  const button = event.target.closest("[data-add]");
  if (!button) return;

  const id = Number(button.dataset.add);
  const book = books.find(item => item.id === id);

  if (!book) return;

  const existingItem = cart.find(item => item.id === id);

  if (existingItem) {
    if (existingItem.quantity >= 99) {
      showToast("Maximum quantity reached.");
      return;
    }
    existingItem.quantity += 1;
  } else {
    cart.push({ id, quantity: 1 });
  }

  saveCart();
  renderCart();
  showToast(`${book.title} added to your cart!`);
});

// ==========================================
// 7. CART CALCULATIONS
// ==========================================

function getSubtotal() {
  return cart.reduce((total, item) => {
    const book = books.find(book => book.id === item.id);
    return total + (book ? book.price * item.quantity : 0);
  }, 0);
}

function getTotalQuantity() {
  return cart.reduce((total, item) => total + item.quantity, 0);
}

function getDelivery() {
  const subtotal = getSubtotal();

  if (subtotal === 0 || subtotal >= 999) return 0;
  return 49;
}

// ==========================================
// 8. DISPLAY SHOPPING CART
// ==========================================

function renderCart() {
  const quantity = getTotalQuantity();
  const subtotal = getSubtotal();
  const delivery = getDelivery();

  cartCount.textContent = quantity;
  cartCount.setAttribute("aria-label", `${quantity} items in cart`);

  cartEmpty.hidden = cart.length !== 0;
  cartSummary.hidden = cart.length === 0;
  cartItems.hidden = cart.length === 0;

  cartItems.innerHTML = cart.map(item => {
    const book = books.find(book => book.id === item.id);
    if (!book) return "";

    return `
      <article class="cart-item">
        <img src="${book.image}" alt="${book.title}"
          onerror="this.onerror=null;this.src='https://placehold.co/100x130/f0eee7/284d3b?text=Book';">

        <div>
          <h3>${book.title}</h3>
          <small>${money(book.price)} each</small>

          <div class="quantity-control">
            <button data-qty="${book.id}" data-change="-1"
              aria-label="Decrease ${book.title} quantity">−</button>
            <span>${item.quantity}</span>
            <button data-qty="${book.id}" data-change="1"
              aria-label="Increase ${book.title} quantity">+</button>
          </div>

          <button class="remove-btn" data-remove="${book.id}">Remove</button>
        </div>

        <span class="cart-item-price">${money(book.price * item.quantity)}</span>
      </article>
    `;
  }).join("");

  document.getElementById("cartSubtotal").textContent = money(subtotal);
  document.getElementById("cartDelivery").textContent =
    delivery === 0 ? "FREE" : money(delivery);
  document.getElementById("cartTotal").textContent =
    money(subtotal + delivery);

  document.getElementById("deliveryNote").textContent =
    subtotal === 0
      ? ""
      : subtotal >= 999
        ? "You've unlocked free delivery!"
        : `Add ${money(999 - subtotal)} more for free delivery.`;

  document.getElementById("checkoutTotal").textContent =
    money(subtotal + delivery);
}

// Change quantities and remove items.
cartItems.addEventListener("click", event => {
  const quantityButton = event.target.closest("[data-qty]");
  const removeButton = event.target.closest("[data-remove]");

  if (quantityButton) {
    const id = Number(quantityButton.dataset.qty);
    const change = Number(quantityButton.dataset.change);
    const item = cart.find(item => item.id === id);

    if (!item) return;

    item.quantity += change;

    if (item.quantity <= 0) {
      cart = cart.filter(item => item.id !== id);
    } else if (item.quantity > 99) {
      item.quantity = 99;
      showToast("Maximum quantity reached.");
    }

    saveCart();
    renderCart();
  }

  if (removeButton) {
    const id = Number(removeButton.dataset.remove);
    cart = cart.filter(item => item.id !== id);
    saveCart();
    renderCart();
    showToast("Book removed from cart.");
  }
});

// ==========================================
// 9. OPEN AND CLOSE CART
// ==========================================

function openCart() {
  cartDrawer.classList.add("open");
  cartDrawer.setAttribute("aria-hidden", "false");
  cartOverlay.hidden = false;
  document.body.classList.add("lock-scroll");
  document.getElementById("closeCart").focus();
}

function closeCart() {
  cartDrawer.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
  cartOverlay.hidden = true;
  document.body.classList.remove("lock-scroll");
  document.getElementById("cartBtn").focus();
}

document.getElementById("cartBtn").addEventListener("click", openCart);
document.getElementById("closeCart").addEventListener("click", closeCart);
cartOverlay.addEventListener("click", closeCart);

document.getElementById("continueShopping").addEventListener("click", () => {
  closeCart();
  document.getElementById("books").scrollIntoView({ behavior: "smooth" });
});

// ==========================================
// 10. DEMO LOGIN AND REGISTRATION
// ==========================================

function openAccount() {
  if (demoUser) {
    showToast(`Welcome, ${demoUser.name}!`);
    return;
  }

  accountModal.showModal();
}

document.getElementById("accountBtn").addEventListener("click", openAccount);

function updateAccountMode() {
  document.getElementById("accountTitle").textContent =
    isRegisterMode ? "Join our readers." : "Welcome back.";

  document.getElementById("accountDescription").textContent =
    isRegisterMode
      ? "Create your demo reader account."
      : "Sign in to your demo reader account.";

  document.getElementById("nameField").hidden = !isRegisterMode;
  document.getElementById("accountName").required = isRegisterMode;

  document.getElementById("accountPassword").autocomplete =
    isRegisterMode ? "new-password" : "current-password";

  document.getElementById("accountSubmit").textContent =
    isRegisterMode ? "Create demo account" : "Sign in";

  document.getElementById("switchText").textContent =
    isRegisterMode ? "Already registered?" : "New here?";

  document.getElementById("switchAccount").textContent =
    isRegisterMode ? "Sign in" : "Create an account";
}

document.getElementById("switchAccount").addEventListener("click", () => {
  isRegisterMode = !isRegisterMode;
  updateAccountMode();
});

document.getElementById("accountForm").addEventListener("submit", event => {
  event.preventDefault();

  const email = document.getElementById("accountEmail").value.trim();
  const password = document.getElementById("accountPassword").value;
  const enteredName = document.getElementById("accountName").value.trim();

  if (password.length < 4) {
    showToast("Please enter at least 4 characters for the demo password.");
    return;
  }

  if (isRegisterMode && !enteredName) {
    showToast("Please enter your name.");
    return;
  }

  // Demo only: no password is saved and no real authentication occurs.
  demoUser = {
    name: isRegisterMode
      ? enteredName
      : email.split("@")[0],
    email
  };

  accountModal.close();
  document.getElementById("accountForm").reset();

  isRegisterMode = false;
  updateAccountMode();

  showToast(`Welcome, ${demoUser.name}! Demo sign-in successful.`);
});

// ==========================================
// 11. CHECKOUT
// ==========================================

document.getElementById("checkoutBtn").addEventListener("click", () => {
  if (cart.length === 0) {
    showToast("Your cart is empty.");
    return;
  }

  closeCart();

  if (demoUser) {
    document.getElementById("customerName").value = demoUser.name;
    document.getElementById("customerEmail").value = demoUser.email;
  }

  document.getElementById("checkoutTotal").textContent =
    money(getSubtotal() + getDelivery());

  checkoutModal.showModal();
});

document.getElementById("checkoutForm").addEventListener("submit", event => {
  event.preventDefault();

  if (cart.length === 0) {
    checkoutModal.close();
    showToast("Your cart is empty.");
    return;
  }

  const customerName = document.getElementById("customerName").value.trim();
  const customerEmail = document.getElementById("customerEmail").value.trim();
  const customerAddress = document.getElementById("customerAddress").value.trim();

  if (!customerName || !customerEmail || !customerAddress) {
    showToast("Please complete all delivery details.");
    return;
  }

  // Recalculate from the current product data.
  const subtotal = getSubtotal();
  const delivery = getDelivery();
  const total = subtotal + delivery;
  const quantity = getTotalQuantity();
  const paymentMethod = document.getElementById("paymentMethod").value;

  // Demo order reference; this is not a real transaction.
  const orderId = "PT" + Date.now().toString().slice(-8);

  document.getElementById("confirmationText").textContent =
    `Thank you, ${customerName}! Your demo order has been created.`;

  document.getElementById("confirmationDetails").innerHTML = `
    <strong>Order reference:</strong> ${orderId}<br>
    <strong>Items:</strong> ${quantity}<br>
    <strong>Delivery:</strong> ${money(delivery)}<br>
    <strong>Total:</strong> ${money(total)}<br>
    <strong>Payment:</strong> ${paymentMethod}<br>
    <small>No real payment or delivery has been arranged.</small>
  `;

  // Clear the cart after successful demo submission.
  cart = [];
  saveCart();
  renderCart();

  checkoutModal.close();
  document.getElementById("checkoutForm").reset();
  confirmationModal.showModal();
});

document.getElementById("finishOrder").addEventListener("click", () => {
  confirmationModal.close();
  document.getElementById("books").scrollIntoView({ behavior: "smooth" });
});

// ==========================================
// 12. NEWSLETTER DEMO
// ==========================================

document.getElementById("newsletterForm").addEventListener("submit", event => {
  event.preventDefault();

  const email = document.getElementById("newsletterEmail").value.trim();

  if (!email) return;

  showToast("Thanks for joining! This is a demo subscription.");
  event.target.reset();
});

// ==========================================
// 13. MOBILE NAVIGATION
// ==========================================

document.getElementById("menuBtn").addEventListener("click", () => {
  const nav = document.getElementById("navLinks");
  const isOpen = nav.classList.toggle("show");

  document.getElementById("menuBtn").setAttribute("aria-expanded", String(isOpen));
});

document.querySelectorAll("#navLinks a").forEach(link => {
  link.addEventListener("click", () => {
    document.getElementById("navLinks").classList.remove("show");
    document.getElementById("menuBtn").setAttribute("aria-expanded", "false");
  });
});

// ==========================================
// 14. DIALOG CLOSE BUTTONS
// ==========================================

document.querySelectorAll("[data-close]").forEach(button => {
  button.addEventListener("click", () => {
    const dialog = document.getElementById(button.dataset.close);
    if (dialog?.open) dialog.close();
  });
});

// ==========================================
// 15. TOAST NOTIFICATIONS
// ==========================================

function showToast(message) {
  const toast = document.getElementById("toast");

  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(toastTimeout);

  toastTimeout = setTimeout(() => {
    toast.classList.remove("show");
  }, 2600);
}

// ==========================================
// 16. INITIALIZE THE WEBSITE
// ==========================================

document.getElementById("year").textContent = new Date().getFullYear();

updateAccountMode();
renderBooks();
renderCart();