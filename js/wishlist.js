
/* =====================================
   STARTUPSAKHI — WISHLIST JS
   Compatible with product.js
===================================== */

const wishlistProducts = [
    {
        id: 101,
        name: "Handmade Pearl Necklace",
        category: "Jewellery",
        seller: "Sakhi Creations",
        price: 799,
        image: "../../assets/customer_home/products/pearl-necklace.jpg"
    },
    {
        id: 102,
        name: "Traditional Oxidised Earrings",
        category: "Jewellery",
        seller: "Meera Jewellery",
        price: 499,
        image: "../../assets/customer_home/products/oxidised-earrings.jpg"
    },
    {
        id: 103,
        name: "Handwoven Cotton Kurti",
        category: "Clothing",
        seller: "Aarohi Boutique",
        price: 1199,
        image: "../../assets/customer_home/products/cotton-kurti.jpg"
    },
    {
        id: 104,
        name: "Decorative Ceramic Vase",
        category: "Home Decor",
        seller: "Artistic Hands",
        price: 899,
        image: "../../assets/customer_home/products/ceramic-vase.jpg"
    },
    {
        id: 105,
        name: "Handcrafted Wall Hanging",
        category: "Art & Crafts",
        seller: "Creative Sakhi",
        price: 599,
        image: "../../assets/customer_home/products/wall-hanging.jpg"
    },
    {
        id: 106,
        name: "Natural Handmade Soap Set",
        category: "Beauty",
        seller: "Pure Blossom",
        price: 349,
        image: "../../assets/customer_home/products/soap-set.jpg"
    },
    {
        id: 107,
        name: "Bohemian Bracelet Set",
        category: "Jewellery",
        seller: "Sakhi Creations",
        price: 399,
        image: "../../assets/customer_home/products/bracelet.jpg"
    },
    {
        id: 108,
        name: "Handmade Decorative Cushion",
        category: "Home Decor",
        seller: "Home Art Studio",
        price: 699,
        image: "../../assets/customer_home/products/cushion.jpg"
    },
    {
        id: 109,
        name: "Embroidered Tote Bag",
        category: "Clothing",
        seller: "Aarohi Boutique",
        price: 549,
        image: "../../assets/customer_home/products/tote-bag.jpg"
    }
];

const wishlistGrid = document.getElementById("wishlistGrid");
const emptyWishlist = document.getElementById("emptyState");
const wishlistCount = document.getElementById("wishlistCount");
const clearWishlistBtn = document.getElementById("clearWishlist");

function getWishlist() {
    try {
        return JSON.parse(localStorage.getItem("wishlist")) || [];
    } catch {
        return [];
    }
}

function saveWishlist(items) {
    localStorage.setItem("wishlist", JSON.stringify(items));
}

// Convert old IDs or new product objects into consistent products.
function getSavedProducts() {
    const savedItems = getWishlist();

    return savedItems.map(item => {
        const id = typeof item === "object" ? item.id : item;

        const defaultProduct = wishlistProducts.find(
            product => String(product.id) === String(id)
        );

        if (typeof item === "object" && item !== null) {
            return {
                ...(defaultProduct || {}),
                ...item,
                image: item.image || defaultProduct?.image || ""
            };
        }

        return defaultProduct;
    }).filter(Boolean);
}

function renderWishlist() {
    if (!wishlistGrid || !emptyWishlist || !wishlistCount) return;

    const products = getSavedProducts();

    wishlistCount.textContent =
        `${products.length} ${products.length === 1 ? "item" : "items"} saved for later`;

    if (products.length === 0) {
        wishlistGrid.innerHTML = "";
        wishlistGrid.hidden = true;
        emptyWishlist.hidden = false;

        if (clearWishlistBtn) {
            clearWishlistBtn.hidden = true;
        }

        return;
    }

    wishlistGrid.hidden = false;
    emptyWishlist.hidden = true;

    if (clearWishlistBtn) {
        clearWishlistBtn.hidden = false;
    }

    wishlistGrid.innerHTML = products.map(product => `
        <article class="wishlist-card">

            <button class="remove-wishlist"
                data-remove="${product.id}"
                aria-label="Remove ${product.name}">
                <i class="fas fa-times"></i>
            </button>

            <a href="product_details.html?id=${product.id}"
               class="wishlist-image">

                <img src="${product.image}"
                     alt="${product.name}"
                     onerror="this.onerror=null; this.src='../../assets/customer_home/logo/arcticons_lotus.png';">
            </a>

            <div class="wishlist-details">

                <p class="wishlist-category">${product.category || ""}</p>

                <h3>${product.name}</h3>

                <p class="wishlist-seller">
                    By ${product.seller || "StartupSakhi Seller"}
                </p>

                <p class="wishlist-price">
                    ₹${Number(product.price).toLocaleString("en-IN")}
                </p>

                <div class="wishlist-buttons">

                    <button class="add-cart-btn"
                        data-cart="${product.id}">
                        Add to Cart
                    </button>

                    <a href="product_details.html?id=${product.id}"
                       class="view-product-btn">
                        View Product
                    </a>

                </div>
            </div>
        </article>
    `).join("");
}

// Remove one product
function removeFromWishlist(productId) {
    const updatedItems = getWishlist().filter(item => {
        const id = typeof item === "object" ? item.id : item;
        return String(id) !== String(productId);
    });

    saveWishlist(updatedItems);
    renderWishlist();
}

// Add product to cart
function addWishlistProductToCart(productId) {
    const product = getSavedProducts().find(
        item => String(item.id) === String(productId)
    );

    if (!product) return;

    let cart = [];

    try {
        cart = JSON.parse(localStorage.getItem("cart")) || [];
    } catch {
        cart = [];
    }

    const existingItem = cart.find(
        item => String(item.id) === String(productId)
    );

    if (existingItem) {
        existingItem.quantity = Number(existingItem.quantity || 0) + 1;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: Number(product.price),
            image: product.image,
            quantity: 1
        });
    }

    localStorage.setItem("cart", JSON.stringify(cart));

    updateCartCount();

    alert("Product added to your cart!");
}

// Update header cart count
function updateCartCount() {
    let cart = [];

    try {
        cart = JSON.parse(localStorage.getItem("cart")) || [];
    } catch {
        cart = [];
    }

    const totalItems = cart.reduce(
        (total, item) => total + Number(item.quantity || 0),
        0
    );

    const cartCount = document.getElementById("cartCount");

    if (cartCount) {
        cartCount.textContent = totalItems;
    }
}

// Handle wishlist buttons
if (wishlistGrid) {
    wishlistGrid.addEventListener("click", function(event) {

        const removeButton = event.target.closest("[data-remove]");
        const cartButton = event.target.closest("[data-cart]");

        if (removeButton) {
            removeFromWishlist(removeButton.dataset.remove);
        }

        if (cartButton) {
            addWishlistProductToCart(cartButton.dataset.cart);
        }
    });
}

// Clear entire wishlist
if (clearWishlistBtn) {
    clearWishlistBtn.addEventListener("click", function() {

        if (getWishlist().length === 0) return;

        if (confirm("Are you sure you want to clear your wishlist?")) {
            saveWishlist([]);
            renderWishlist();
        }
    });
}

renderWishlist();
updateCartCount();
