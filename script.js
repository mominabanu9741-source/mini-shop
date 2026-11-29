// Product data (prices are numbers; formatted only when displayed)
const products = [
  { id: 1, name: "Notebook", price: 120, category: "Stationery", icon: "NB" },
  { id: 2, name: "Pen Pack", price: 80, category: "Stationery", icon: "PN" },
  { id: 3, name: "Desk Lamp", price: 650, category: "Home", icon: "DL" },
  { id: 4, name: "Water Bottle", price: 299, category: "Home", icon: "WB" },
  { id: 5, name: "Backpack", price: 1299, category: "Accessories", icon: "BP" },
  { id: 6, name: "Wireless Mouse", price: 549, category: "Electronics", icon: "WM" },
  { id: 7, name: "USB Cable", price: 199, category: "Electronics", icon: "UC" },
  { id: 8, name: "Sticky Notes", price: 60, category: "Stationery", icon: "SN" },
  { id: 9, name: "Phone Stand", price: 349, category: "Accessories", icon: "PS" },
  { id: 10, name: "Highlighter Set", price: 150, category: "Stationery", icon: "HS" }
];

// Delivery rule: Rs 40 if the subtotal is below Rs 500, free otherwise
const FREE_DELIVERY_ABOVE = 500;
const DELIVERY_FEE = 40;

// Cart: an object keyed by product id, value = quantity
const CART_KEY = "miniShopCart";
let cart = loadCart();

function loadCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || {};
  } catch (e) {
    return {};
  }
}

function saveCart() {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  } catch (e) { /* storage unavailable */ }
  renderCart();
}

function addToCart(id) {
  cart[id] = (cart[id] || 0) + 1;
  saveCart();
}

function changeQuantity(id, delta) {
  cart[id] = (cart[id] || 0) + delta;
  if (cart[id] <= 0) delete cart[id];
  saveCart();
}

function removeItem(id) {
  delete cart[id];
  saveCart();
}

function findProduct(id) {
  return products.find(function (p) { return p.id === Number(id); });
}

function itemCount() {
  return Object.keys(cart).reduce(function (sum, id) {
    return sum + cart[id];
  }, 0);
}

function totals() {
  const subtotal = Object.keys(cart).reduce(function (sum, id) {
    const p = findProduct(id);
    return p ? sum + p.price * cart[id] : sum;
  }, 0);
  const delivery = subtotal > 0 && subtotal < FREE_DELIVERY_ABOVE ? DELIVERY_FEE : 0;
  return { subtotal: subtotal, delivery: delivery, total: subtotal + delivery };
}

function formatMoney(amount) {
  return amount.toLocaleString("en-IN", { style: "currency", currency: "INR" });
}

function makeEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

function renderProducts() {
  const box = document.getElementById("products");
  box.textContent = "";

  products.forEach(function (p) {
    const card = makeEl("article", "product-card");
    card.appendChild(makeEl("div", "product-icon", p.icon));
    card.appendChild(makeEl("h3", "", p.name));
    card.appendChild(makeEl("p", "category", p.category));
    card.appendChild(makeEl("p", "price", formatMoney(p.price)));

    const btn = makeEl("button", "add-btn", "Add to cart");
    btn.dataset.id = p.id;
    card.appendChild(btn);

    box.appendChild(card);
  });
}

function makeQtyButton(label, action, id) {
  const btn = makeEl("button", "qty-btn", label);
  btn.dataset.action = action;
  btn.dataset.id = id;
  return btn;
}

// Builds the summary rows (subtotal, delivery, grand total) into a container
function appendSummary(container) {
  const t = totals();
  const summary = makeEl("div", "summary");

  function summaryRow(label, value, extraClass) {
    const row = makeEl("div", "summary-row" + (extraClass ? " " + extraClass : ""));
    row.appendChild(makeEl("span", "", label));
    row.appendChild(makeEl("span", "", value));
    summary.appendChild(row);
  }

  summaryRow("Subtotal", formatMoney(t.subtotal));
  summaryRow("Delivery", t.delivery === 0 ? "Free" : formatMoney(t.delivery));
  summaryRow("Grand total", formatMoney(t.total), "grand");

  container.appendChild(summary);
}

function renderCart() {
  document.getElementById("cart-count").textContent = itemCount();

  const box = document.getElementById("cart");
  box.textContent = "";

  const ids = Object.keys(cart);

  // Empty cart state
  if (ids.length === 0) {
    box.appendChild(makeEl("p", "empty", "Your cart is empty. Add something from the products list."));
    return;
  }

  const table = makeEl("table", "cart-table");

  const thead = makeEl("thead");
  const headRow = makeEl("tr");
  ["Item", "Qty", "Total", ""].forEach(function (h) {
    headRow.appendChild(makeEl("th", "", h));
  });
  thead.appendChild(headRow);
  table.appendChild(thead);

  const tbody = makeEl("tbody");
  ids.forEach(function (id) {
    const p = findProduct(id);
    if (!p) return;

    const row = makeEl("tr");
    row.appendChild(makeEl("td", "", p.name));

    const qtyCell = makeEl("td", "qty-cell");
    qtyCell.appendChild(makeQtyButton("-", "decrease", id));
    qtyCell.appendChild(makeEl("span", "qty", String(cart[id])));
    qtyCell.appendChild(makeQtyButton("+", "increase", id));
    row.appendChild(qtyCell);

    row.appendChild(makeEl("td", "line-total", formatMoney(p.price * cart[id])));

    const removeCell = makeEl("td");
    removeCell.appendChild(makeQtyButton("Remove", "remove", id));
    row.appendChild(removeCell);

    tbody.appendChild(row);
  });
  table.appendChild(tbody);
  box.appendChild(table);

  appendSummary(box);

  // Checkout button
  const checkoutBtn = makeEl("button", "checkout-btn", "Checkout");
  checkoutBtn.dataset.action = "checkout";
  box.appendChild(checkoutBtn);
}

// Checkout preview (demonstration only, no payment)
function openCheckout() {
  const dialog = document.getElementById("checkout-dialog");
  dialog.textContent = "";

  dialog.appendChild(makeEl("h2", "", "Order preview"));
  dialog.appendChild(makeEl("p", "demo-note",
    "Demonstration only. No payment is taken and no order is placed."));

  const list = makeEl("ul", "order-list");
  Object.keys(cart).forEach(function (id) {
    const p = findProduct(id);
    if (!p) return;
    list.appendChild(makeEl("li", "",
      p.name + " x " + cart[id] + " = " + formatMoney(p.price * cart[id])));
  });
  dialog.appendChild(list);

  appendSummary(dialog);

  const closeBtn = makeEl("button", "close-btn", "Close");
  closeBtn.dataset.action = "close";
  dialog.appendChild(closeBtn);

  dialog.showModal();
}

// Add to cart buttons (one listener for all product cards)
document.getElementById("products").addEventListener("click", function (e) {
  const btn = e.target.closest(".add-btn");
  if (!btn) return;
  addToCart(Number(btn.dataset.id));
});

// Quantity, remove and checkout buttons (one listener for the whole cart)
document.getElementById("cart").addEventListener("click", function (e) {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;
  const action = btn.dataset.action;
  const id = Number(btn.dataset.id);

  if (action === "increase") changeQuantity(id, 1);
  if (action === "decrease") changeQuantity(id, -1);
  if (action === "remove") removeItem(id);
  if (action === "checkout") openCheckout();
});

// Close button inside the dialog, and clicking the dark backdrop
document.getElementById("checkout-dialog").addEventListener("click", function (e) {
  if (e.target.closest("button[data-action='close']") || e.target === this) {
    this.close();
  }
});

renderProducts();
renderCart();