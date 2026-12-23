
/* =====================================
   STARTUPSAKHI — CART FUNCTIONALITY
===================================== */

const cartItemsContainer = document.getElementById("cartItems");
const emptyCart = document.getElementById("emptyCart");
const orderSummary = document.getElementById("orderSummary");

const subtotalElement = document.getElementById("subtotal");
const deliveryElement = document.getElementById("deliveryCharge");
const discountElement = document.getElementById("discount");
const grandTotalElement = document.getElementById("grandTotal");

const cartItemCount = document.getElementById("cartItemCount");
const cartCount = document.getElementById("cartCount");

const clearCartBtn = document.getElementById("clearCartBtn");
const checkoutBtn = document.getElementById("checkoutBtn");

const DELIVERY_CHARGE = 0;
const DISCOUNT = 0;

function getCart() {
  return JSON.parse(localStorage.getItem("cart")) || [];
}

function saveCart(cart) {
  localStorage.setItem("cart", JSON.stringify(cart));
}

function formatPrice(amount) {
  return "₹" + Number(amount).toLocaleString("en-IN");
}

function updateCartCount(cart) {
  const totalItems = cart.reduce(
    (total, item) => total + Number(item.quantity || 0),
    0
  );

  if (cartCount) {
    cartCount.textContent = totalItems;
  }
}

function renderCart() {
  const cart = getCart();

  updateCartCount(cart);

  const totalItems = cart.reduce(
    (total, item) => total + Number(item.quantity || 0),
    0
  );

  cartItemCount.textContent = totalItems;

  if (cart.length === 0) {
    cartItemsContainer.innerHTML = "";
    cartItemsContainer.style.display = "none";

    emptyCart.style.display = "block";
    orderSummary.style.display = "none";
    clearCartBtn.style.display = "none";

    subtotalElement.textContent = formatPrice(0);
    deliveryElement.textContent = formatPrice(0);
    discountElement.textContent = formatPrice(0);
    grandTotalElement.textContent = formatPrice(0);

    checkoutBtn.classList.add("disabled");

    return;
  }

  cartItemsContainer.style.display = "block";
  emptyCart.style.display = "none";
  orderSummary.style.display = "block";
  clearCartBtn.style.display = "inline-block";

  checkoutBtn.classList.remove("disabled");

  cartItemsContainer.innerHTML = cart.map(item => {
    const price = Number(item.price) || 0;
    const quantity = Math.max(1, Number(item.quantity) || 1);
    const itemTotal = price * quantity;

    return `
      <div class="cart-item">

        <div class="cart-product-info">

          <div class="cart-product-image">
            <img src="${item.image || ""}"
                 alt="${item.name || "Product"}"
                 onerror="this.style.display='none'">
          </div>

          <div class="cart-product-details">
            <h3>${item.name || "Product"}</h3>
            <p>Handcrafted with love ♡</p>

            <button class="remove-item"
              onclick="removeCartItem('${item.id}')">
              Remove
            </button>
          </div>

        </div>

        <div class="cart-price">
          ${formatPrice(price)}
        </div>

        <div class="quantity-control">
          <button onclick="changeQuantity('${item.id}', -1)"
            aria-label="Decrease quantity">−</button>

          <span>${quantity}</span>

          <button onclick="changeQuantity('${item.id}', 1)"
            aria-label="Increase quantity">+</button>
        </div>

        <div class="cart-item-total">
          ${formatPrice(itemTotal)}
        </div>

      </div>
    `;
  }).join("");

  updateOrderSummary(cart);
}

function updateOrderSummary(cart) {
  const subtotal = cart.reduce((total, item) => {
    return total +
      (Number(item.price) || 0) *
      (Number(item.quantity) || 1);
  }, 0);

  const grandTotal = subtotal + DELIVERY_CHARGE - DISCOUNT;

  subtotalElement.textContent = formatPrice(subtotal);
  deliveryElement.textContent = formatPrice(DELIVERY_CHARGE);
  discountElement.textContent = formatPrice(DISCOUNT);
  grandTotalElement.textContent = formatPrice(grandTotal);
}

function changeQuantity(productId, change) {
  let cart = getCart();

  cart = cart.map(item => {
    if (String(item.id) === String(productId)) {
      item.quantity = Math.max(
        1,
        (Number(item.quantity) || 1) + change
      );
    }

    return item;
  });

  saveCart(cart);
  renderCart();
}

function removeCartItem(productId) {
  const cart = getCart().filter(
    item => String(item.id) !== String(productId)
  );

  saveCart(cart);
  renderCart();
}

clearCartBtn.addEventListener("click", () => {
  if (getCart().length === 0) return;

  const confirmClear = confirm(
    "Are you sure you want to remove all products from your cart?"
  );

  if (confirmClear) {
    saveCart([]);
    renderCart();
  }
});

renderCart();
