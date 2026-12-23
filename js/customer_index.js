
/* =====================================================
   STARTUPSAKHI - CUSTOMER HOME PAGE JAVASCRIPT
   ===================================================== */

document.addEventListener("DOMContentLoaded", () => {

    // ==========================================
    // 1. PRODUCT DATA
    // ==========================================

    const products = [
        {
            id: "101",
            name: "Handcrafted Ceramic Mug",
            price: 499,
            category: "Pottery & Ceramics",
            seller: "Earthy Creations"
        },
        {
            id: "102",
            name: "Traditional Handmade Earrings",
            price: 349,
            category: "Jewellery",
            seller: "Little Art Studio"
        },
        {
            id: "103",
            name: "Decorative Scented Candle",
            price: 299,
            category: "Handicrafts",
            seller: "The Cozy Corner"
        },
        {
            id: "104",
            name: "Traditional Homemade Ladoo",
            price: 250,
            category: "Homemade Food",
            seller: "Sweet Moments"
        }
    ];


    // ==========================================
    // 2. LOCAL STORAGE
    // ==========================================

    function getStorage(key) {
        try {
            const data = JSON.parse(localStorage.getItem(key));
            return Array.isArray(data) ? data : [];
        } catch (error) {
            return [];
        }
    }

    function saveStorage(key, data) {
        localStorage.setItem(key, JSON.stringify(data));
    }

    let cart = getStorage("startupSakhiCart");
    let wishlist = getStorage("startupSakhiWishlist");


    // ==========================================
    // 3. MOBILE NAVIGATION
    // ==========================================

    const mobileMenuBtn = document.getElementById("mobileMenuBtn");
    const mobileNavigation = document.getElementById("mobileNavigation");

    if (mobileMenuBtn && mobileNavigation) {

        mobileMenuBtn.addEventListener("click", () => {

            const isOpen = mobileNavigation.classList.toggle("show");

            mobileMenuBtn.setAttribute("aria-expanded", isOpen);

            mobileMenuBtn.innerHTML = isOpen
                ? '<i class="fa-solid fa-xmark"></i>'
                : '<i class="fa-solid fa-bars"></i>';

        });

    }


    // ==========================================
    // 4. UPDATE CART COUNT
    // ==========================================

    function updateCartCount() {

        const cartCount = document.getElementById("cartCount");

        if (cartCount) {

            const totalItems = cart.reduce(
                (total, item) => total + item.quantity,
                0
            );

            cartCount.textContent = totalItems;

        }

    }


    // ==========================================
    // 5. ADD TO CART
    // ==========================================

    document.querySelectorAll(".add-cart-btn").forEach(button => {

        button.addEventListener("click", () => {

            const productId = button.dataset.productId;

            const product = products.find(
                item => item.id === productId
            );

            if (!product) return;

            const existingItem = cart.find(
                item => item.id === productId
            );

            if (existingItem) {

                existingItem.quantity += 1;

            } else {

                cart.push({
                    ...product,
                    quantity: 1
                });

            }

            saveStorage("startupSakhiCart", cart);

            updateCartCount();

            const originalHTML = button.innerHTML;

            button.innerHTML = '<i class="fa-solid fa-check"></i>';
            button.classList.add("added");

            setTimeout(() => {

                button.innerHTML = originalHTML;
                button.classList.remove("added");

            }, 1000);

        });

    });


    // ==========================================
    // 6. ADD / REMOVE WISHLIST
    // ==========================================

    function updateWishlistButtons() {

        document.querySelectorAll(".wishlist-btn").forEach(button => {

            const productId = button.dataset.productId;

            const isSaved = wishlist.some(
                item => item.id === productId
            );

            button.classList.toggle("active", isSaved);

            button.innerHTML = isSaved
                ? '<i class="fa-solid fa-heart"></i>'
                : '<i class="fa-regular fa-heart"></i>';

        });

    }

    document.querySelectorAll(".wishlist-btn").forEach(button => {

        button.addEventListener("click", () => {

            const productId = button.dataset.productId;

            const product = products.find(
                item => item.id === productId
            );

            if (!product) return;

            const existingIndex = wishlist.findIndex(
                item => item.id === productId
            );

            if (existingIndex !== -1) {

                wishlist.splice(existingIndex, 1);

            } else {

                wishlist.push(product);

            }

            saveStorage("startupSakhiWishlist", wishlist);

            updateWishlistButtons();

        });

    });


    // ==========================================
    // 7. HOMEPAGE SEARCH
    // ==========================================

    const searchForm = document.getElementById("homeSearchForm");
    const searchInput = document.getElementById("homeSearchInput");

    if (searchForm && searchInput) {

        searchForm.addEventListener("submit", (event) => {

            event.preventDefault();

            const searchValue = searchInput.value.trim();

            if (!searchValue) return;

            window.location.href =
                `search.html?q=${encodeURIComponent(searchValue)}`;

        });

    }


    // ==========================================
    // 8. INITIALIZE
    // ==========================================

    updateCartCount();

    updateWishlistButtons();

});






