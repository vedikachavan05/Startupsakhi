
/* =========================================
   STARTUPSAKHI - CATEGORIES JS
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    /* =====================================
       PRODUCT DATA
    ===================================== */

    const imageFolder =
        "../../assets/customer_home/images/startupsakhi_product_images/";

    const products = [
        {
            id: 101,
            name: "Pearl Necklace",
            price: 799,
            category: "Jewellery",
            seller: "Sakhi Creations",
            image: imageFolder + "pearl-necklace.jpg"
        },
        {
            id: 102,
            name: "Oxidised Earrings",
            price: 499,
            category: "Jewellery",
            seller: "Artisan Jewels",
            image: imageFolder + "oxidised-earrings.jpg"
        },
        {
            id: 103,
            name: "Cotton Kurti",
            price: 999,
            category: "Clothing",
            seller: "Sakhi Fashion",
            image: imageFolder + "cotton-kurti.jpg"
        },
        {
            id: 104,
            name: "Ceramic Vase",
            price: 699,
            category: "Home Decor",
            seller: "Creative Hands",
            image: imageFolder + "ceramic-vase.jpg"
        },
        {
            id: 105,
            name: "Wall Hanging",
            price: 599,
            category: "Home Decor",
            seller: "Handmade Stories",
            image: imageFolder + "wall-hanging.jpg"
        },
        {
            id: 106,
            name: "Handmade Soap Set",
            price: 349,
            category: "Beauty",
            seller: "Natural Glow",
            image: imageFolder + "handmade-soap-set.jpg"
        },
        {
            id: 107,
            name: "Handcrafted Bracelet",
            price: 399,
            category: "Jewellery",
            seller: "Sakhi Creations",
            image: imageFolder + "handcrafted-bracelet.jpg"
        },
        {
            id: 108,
            name: "Printed Cushion",
            price: 549,
            category: "Home Decor",
            seller: "Creative Hands",
            image: imageFolder + "printed-cushion.jpg"
        },
        {
            id: 109,
            name: "Handmade Tote Bag",
            price: 449,
            category: "Art & Crafts",
            seller: "Sakhi Crafts",
            image: imageFolder + "handmade-tote-bag.jpg"
        },
        {
            id: 110,
            name: "Homemade Chocolate Box",
            price: 499,
            category: "Food & Bakery",
            seller: "Sweet Sakhi",
            image: imageFolder + "homemade-chocolate-box.jpg"
        },
        {
            id: 111,
            name: "Homemade Cookies",
            price: 299,
            category: "Food & Bakery",
            seller: "Bake With Love",
            image: imageFolder + "homemade-cookies.jpg"
        }
    ];


    /* =====================================
       CATEGORY DATA
    ===================================== */

    const categories = [
        {
            name: "Jewellery",
            description: "Beautiful handmade accessories.",
            image: "../../assets/customer_home/images/jewellary.jpeg.jpeg"
        },
        {
            name: "Clothing",
            description: "Traditional and modern fashion.",
            image: "../../assets/customer_home/images/textiles.jpeg.jpeg"
        },
        {
            name: "Home Decor",
            description: "Make your home feel special.",
            image: "../../assets/customer_home/images/terracottaheritage.jpeg.jpeg"
        },
        {
            name: "Art & Crafts",
            description: "Unique creations made by hand.",
            image: "../../assets/customer_home/images/paintings.jpeg.jpeg"
        },
        {
            name: "Beauty",
            description: "Natural and handmade beauty products.",
            image: "../../assets/customer_home/images/beauty_products.jpeg.jpeg"
        },
        {
            name: "Food & Bakery",
            description: "Delicious homemade treats and baked goodies.",
            image: "../../assets/customer_home/images/cakes.jpeg.jpeg"
        }
    ];


    /* =====================================
       ELEMENTS
    ===================================== */

    const categoryGrid = document.getElementById("categoryGrid");
    const productsSection = document.getElementById("categoryProductsSection");
    const productsGrid = document.getElementById("categoryProductsGrid");
    const selectedTitle = document.getElementById("selectedCategoryTitle");
    const selectedCount = document.getElementById("selectedCategoryCount");
    const showAllButton = document.getElementById("showAllCategories");


    if (
        !categoryGrid ||
        !productsSection ||
        !productsGrid ||
        !selectedTitle ||
        !selectedCount ||
        !showAllButton
    ) {
        console.error("StartupSakhi: Required category HTML elements are missing.");
        return;
    }


    /* =====================================
       RENDER CATEGORY CARDS
    ===================================== */

    function renderCategories() {

        categoryGrid.innerHTML = categories.map(category => {

            const count = products.filter(product =>
                product.category === category.name
            ).length;

            return `
                <article class="category-card"
                    data-category="${category.name}"
                    tabindex="0"
                    role="button"
                    aria-label="Explore ${category.name}">

                    <img
                        src="${category.image}"
                        alt="${category.name}"
                        loading="lazy"
                        onerror="this.onerror=null;this.src='../../assets/customer_home/logo/arcticons_lotus.png'"
                    >

                    <div class="category-card-content">

                        <h3>${category.name}</h3>

                        <p>${category.description}</p>

                        <p>${count} Products</p>

                        <button
                            type="button"
                            class="explore-category"
                            data-category="${category.name}">
                            Explore Category
                            <i class="fas fa-arrow-right"></i>
                        </button>

                    </div>

                </article>
            `;
        }).join("");
    }


    /* =====================================
       RENDER PRODUCTS
    ===================================== */

    function renderProducts(productList) {

        if (productList.length === 0) {

            productsGrid.innerHTML = `
                <div class="category-empty">
                    No products available here yet.
                </div>
            `;

            return;
        }

        productsGrid.innerHTML = productList.map(product => `

            <article class="category-product-card">

                <img
                    src="${product.image}"
                    alt="${product.name}"
                    loading="lazy"
                    onerror="this.onerror=null;this.src='../../assets/customer_home/logo/arcticons_lotus.png'"
                >

                <div class="category-product-info">

                    <h3>${product.name}</h3>

                    <p>By ${product.seller}</p>

                    <div class="category-product-bottom">

                        <strong>₹${product.price}</strong>

                        <a
                            href="product_details.html?id=${product.id}"
                            class="view-product-btn">
                            View Product
                        </a>

                    </div>

                </div>

            </article>

        `).join("");
    }


    /* =====================================
       RENDER SELECTED CATEGORY PRODUCTS
    ===================================== */

    function renderCategoryProducts(categoryName, shouldScroll = true) {

        const filteredProducts = products.filter(product =>
            product.category === categoryName
        );

        selectedTitle.textContent = categoryName;

        selectedCount.textContent =
            `${filteredProducts.length} products available`;

        // Show View All Products button again
        showAllButton.style.display = "block";

        // Update selected category styling
        document.querySelectorAll(".category-card").forEach(card => {

            card.classList.toggle(
                "selected-category",
                card.dataset.category === categoryName
            );

            card.classList.remove("active");

        });

        // Update URL
        window.history.replaceState(
            {},
            "",
            `categories.html?category=${encodeURIComponent(categoryName)}`
        );

        // Display selected category products
        renderProducts(filteredProducts);

        if (shouldScroll) {

            productsSection.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

        }
    }


    /* =====================================
       SHOW ALL PRODUCTS
    ===================================== */

    function showAllCategories() {

        selectedTitle.textContent = "All Products";

        selectedCount.textContent =
            `${products.length} products available`;

        // Remove selected category styling
        document.querySelectorAll(".category-card").forEach(card => {

            card.classList.remove("selected-category");
            card.classList.remove("active");

        });

        // Display all products
        renderProducts(products);

        // Hide View All Products button
        showAllButton.style.display = "none";

        // Remove category filter from URL
        window.history.replaceState(
            {},
            "",
            window.location.pathname
        );

        // Scroll to products
        productsSection.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    }


    /* =====================================
       CATEGORY CLICK EVENTS
    ===================================== */

    categoryGrid.addEventListener("click", function (event) {

        const button = event.target.closest(".explore-category");
        const card = event.target.closest(".category-card");

        if (button) {

            event.stopPropagation();

            renderCategoryProducts(button.dataset.category);

        } else if (card) {

            renderCategoryProducts(card.dataset.category);

        }

    });


    /* =====================================
       CATEGORY KEYBOARD ACCESSIBILITY
    ===================================== */

    categoryGrid.addEventListener("keydown", function (event) {

        if (
            event.target.classList.contains("category-card") &&
            (event.key === "Enter" || event.key === " ")
        ) {

            event.preventDefault();

            renderCategoryProducts(
                event.target.dataset.category
            );

        }

    });


    /* =====================================
       VIEW ALL PRODUCTS BUTTON
    ===================================== */

    showAllButton.addEventListener("click", showAllCategories);


    /* =====================================
       INITIAL PAGE DISPLAY
    ===================================== */

    renderCategories();

    selectedTitle.textContent = "Explore Products";

    selectedCount.textContent =
        "Choose a category to explore products.";

    // Initially hide products
    productsGrid.innerHTML = `
        <div class="category-empty">
            Select any category above or click View All Products
            to discover our collection.
        </div>
    `;

    // Show View All Products button initially
    showAllButton.style.display = "block";


    /* =====================================
       URL CATEGORY SELECTION
    ===================================== */

    const urlParams = new URLSearchParams(window.location.search);
    const selectedCategory = urlParams.get("category");

    const validCategory = categories.find(category =>
        category.name === selectedCategory
    );

    if (validCategory) {

        renderCategoryProducts(validCategory.name, false);

    }


    /* =====================================
       CART COUNT
    ===================================== */

    if (typeof window.updateCartCount === "function") {
        window.updateCartCount();
    }

});
