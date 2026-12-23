
/* =====================================
   STARTUPSAKHI — PRODUCT DETAILS JS
===================================== */

const imageFolder = "../../assets/customer_home/images/startupsakhi_product_images/";

const detailProducts = [
    {
        id: 101,
        name: "Handmade Pearl Necklace",
        category: "Jewellery",
        seller: "Sakhi Creations",
        price: 799,
        rating: 4.8,
        image: imageFolder + "pearl-necklace.jpg",
        description: "A beautiful handmade pearl necklace crafted with care. Perfect for celebrations, gifting and everyday elegance."
    },
    {
        id: 102,
        name: "Traditional Oxidised Earrings",
        category: "Jewellery",
        seller: "Meera Jewellery",
        price: 499,
        rating: 4.6,
        image: imageFolder + "oxidised-earrings.jpg",
        description: "Traditional oxidised earrings with a beautiful handcrafted finish. Add a graceful touch to your ethnic outfits."
    },
    {
        id: 103,
        name: "Handwoven Cotton Kurti",
        category: "Clothing",
        seller: "Aarohi Boutique",
        price: 1199,
        rating: 4.7,
        image: imageFolder + "cotton-kurti.jpg",
        description: "A comfortable handwoven cotton kurti made with care. A lovely choice for daily wear and casual occasions."
    },
    {
        id: 104,
        name: "Decorative Ceramic Vase",
        category: "Home Decor",
        seller: "Artistic Hands",
        price: 899,
        rating: 4.5,
        image: imageFolder + "ceramic-vase.jpg",
        description: "A decorative ceramic vase that brings warmth and handmade charm to your home."
    },
    {
        id: 105,
        name: "Handcrafted Wall Hanging",
        category: "Art & Crafts",
        seller: "Creative Sakhi",
        price: 599,
        rating: 4.9,
        image: imageFolder + "wall-hanging.jpg",
        description: "A unique handcrafted wall hanging designed to add colour and personality to your living space."
    },
    {
        id: 106,
        name: "Natural Handmade Soap Set",
        category: "Beauty",
        seller: "Pure Blossom",
        price: 349,
        rating: 4.6,
        image: imageFolder + "handmade-soap-set.jpg",
        description: "A lovely set of handmade soaps, carefully prepared for a refreshing everyday self-care routine."
    },
    {
        id: 107,
        name: "Bohemian Bracelet Set",
        category: "Jewellery",
        seller: "Sakhi Creations",
        price: 399,
        rating: 4.4,
        image: imageFolder + "handcrafted-bracelet.jpg",
        description: "A charming bohemian bracelet set that pairs beautifully with casual and festive outfits."
    },
    {
        id: 108,
        name: "Handmade Decorative Cushion",
        category: "Home Decor",
        seller: "Home Art Studio",
        price: 699,
        rating: 4.7,
        image: imageFolder + "printed-cushion.jpg",
        description: "A handmade decorative cushion that adds a cosy and artistic touch to your home."
    },
    {
        id: 109,
        name: "Embroidered Tote Bag",
        category: "Clothing",
        seller: "Aarohi Boutique",
        price: 549,
        rating: 4.8,
        image: imageFolder + "handmade-tote-bag.jpg",
        description: "A reusable tote bag featuring beautiful embroidery, handmade with attention to detail."
    },
    {
        id: 110,
        name: "Homemade Chocolate Box",
        category: "Food & Bakery",
        seller: "Sweet Sakhi",
        price: 499,
        rating: 4.8,
        image: imageFolder + "homemade-chocolate-box.jpg",
        description: "A delightful box of homemade chocolates, perfect for gifting and special occasions."
    },
    {
        id: 111,
        name: "Homemade Cookies",
        category: "Food & Bakery",
        seller: "Bake With Love",
        price: 299,
        rating: 4.7,
        image: imageFolder + "homemade-cookies.jpg",
        description: "Freshly prepared homemade cookies, lovingly baked for a delicious treat."
    }
];


/* =====================================
   GET PRODUCT ID FROM URL
===================================== */

const params = new URLSearchParams(window.location.search);
const productId = params.get("id");

const product = detailProducts.find(
    item => String(item.id) === String(productId)
);


/* =====================================
   LOCAL STORAGE FUNCTIONS
===================================== */

function readStorage(key) {
    try {
        return JSON.parse(localStorage.getItem(key)) || [];
    } catch {
        return [];
    }
}

function saveStorage(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}


/* =====================================
   UPDATE CART COUNT
===================================== */

function updateDetailCartCount() {
    const cart = readStorage("cart");

    const count = cart.reduce(
        (sum, item) => sum + Number(item.quantity || 0), 0
    );

    const cartCount = document.getElementById("cartCount");

    if (cartCount) {
        cartCount.textContent = count;
    }
}


/* =====================================
   RENDER PRODUCT DETAILS
===================================== */

function renderProduct() {

    if (!product) {
        document.querySelector(".product-details-layout").innerHTML = `
            <div class="empty-state">
                <h3>Product not found</h3>
                <p>Please return to the products page.</p>
                <a href="product.html">Explore Products</a>
            </div>
        `;

        document.querySelector(".related-section").hidden = true;
        return;
    }

    const detailImage = document.getElementById("detailImage");

    detailImage.src = product.image;
    detailImage.alt = product.name;

    detailImage.onerror = function () {
        this.onerror = null;
        this.src = "../../assets/customer_home/logo/arcticons_lotus.png";
    };

    document.getElementById("detailName").textContent = product.name;
    document.getElementById("detailCategory").textContent = product.category;
    document.getElementById("detailSeller").textContent = product.seller;

    document.getElementById("detailPrice").textContent =
        `₹${product.price.toLocaleString("en-IN")}`;

    document.getElementById("detailRating").textContent = product.rating;

    document.getElementById("detailDescription").textContent =
        product.description;

    renderRelatedProducts();
    updateWishlistButton();
}


/* =====================================
   WISHLIST FUNCTIONS
===================================== */

function getWishlistIds() {
    return readStorage("wishlist").map(item =>
        String(typeof item === "object" ? item.id : item)
    );
}

function updateWishlistButton() {
    const button = document.getElementById("addToWishlistBtn");

    const isSaved = getWishlistIds().includes(String(product.id));

    button.classList.toggle("active", isSaved);

    button.innerHTML = isSaved
        ? '<i class="fas fa-heart"></i>'
        : '<i class="far fa-heart"></i>';
}

function toggleWishlist() {

    let wishlist = readStorage("wishlist");

    const exists = wishlist.some(item =>
        String(typeof item === "object" ? item.id : item) === String(product.id)
    );

    if (exists) {

        wishlist = wishlist.filter(item =>
            String(typeof item === "object" ? item.id : item) !== String(product.id)
        );

    } else {

        wishlist.push({
            id: product.id,
            name: product.name,
            category: product.category,
            seller: product.seller,
            price: product.price,
            image: product.image
        });
    }

    saveStorage("wishlist", wishlist);

    updateWishlistButton();

    alert(exists ? "Removed from wishlist." : "Added to wishlist!");
}


/* =====================================
   ADD PRODUCT TO CART
===================================== */

function addProductToCart(quantity = 1) {

    let cart = readStorage("cart");

    const existing = cart.find(
        item => String(item.id) === String(product.id)
    );

    if (existing) {

        existing.quantity = Number(existing.quantity || 0) + quantity;

    } else {

        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            quantity
        });
    }

    saveStorage("cart", cart);

    updateDetailCartCount();
}


/* =====================================
   RELATED PRODUCTS
===================================== */

function renderRelatedProducts() {

    const related = detailProducts
        .filter(item =>
            item.category === product.category &&
            item.id !== product.id
        )
        .slice(0, 3);

    const grid = document.getElementById("relatedProducts");

    grid.innerHTML = related.map(item => `
        <article class="related-card">

            <a href="product_details.html?id=${item.id}">
                <img
                    src="${item.image}"
                    alt="${item.name}"
                    onerror="this.onerror=null;this.src='../../assets/customer_home/logo/arcticons_lotus.png'"
                >
            </a>

            <div class="related-card-info">

                <p>${item.category}</p>

                <h3>${item.name}</h3>

                <strong>₹${item.price.toLocaleString("en-IN")}</strong>

                <br>

                <a href="product_details.html?id=${item.id}">
                    View Details →
                </a>

            </div>

        </article>
    `).join("");

    if (!related.length) {
        grid.innerHTML = "<p>More creations coming soon.</p>";
    }
}


/* =====================================
   PAGE INITIALIZATION
===================================== */

document.addEventListener("DOMContentLoaded", () => {

    renderProduct();
    updateDetailCartCount();

    if (!product) return;

    const quantityInput = document.getElementById("quantity");

    /* DECREASE QUANTITY */
    document.getElementById("decreaseQty").addEventListener("click", () => {
        quantityInput.value = Math.max(
            1,
            Number(quantityInput.value) - 1
        );
    });

    /* INCREASE QUANTITY */
    document.getElementById("increaseQty").addEventListener("click", () => {
        quantityInput.value = Math.min(
            10,
            Number(quantityInput.value) + 1
        );
    });

    /* VALIDATE QUANTITY */
    quantityInput.addEventListener("change", () => {
        quantityInput.value = Math.min(
            10,
            Math.max(1, Number(quantityInput.value) || 1)
        );
    });

    /* ADD TO CART */
    document.getElementById("addToCartBtn").addEventListener("click", () => {

        addProductToCart(Number(quantityInput.value));

        alert("Product added to your cart!");
    });

    /* WISHLIST */
    document.getElementById("addToWishlistBtn")
        .addEventListener("click", toggleWishlist);

    /* BUY NOW */
    document.getElementById("buyNowBtn").addEventListener("click", () => {

        addProductToCart(Number(quantityInput.value));

        window.location.href = "cart.html";
    });

});
