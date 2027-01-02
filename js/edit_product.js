
/* =========================================
   STARTUPSAKHI — EDIT PRODUCT JAVASCRIPT
   Django Backend Connected
========================================= */

document.addEventListener("DOMContentLoaded", async () => {

    const form = document.getElementById("editProductForm");
    const imageInput = document.getElementById("productImages");
    const currentPreview = document.getElementById("currentImagePreview");
    const newPreview = document.getElementById("newImagePreview");

    if (!form) return;

    // =====================================
    // MOBILE SIDEBAR
    // =====================================

    const menuToggle = document.getElementById("menuToggle");
    const sidebar = document.getElementById("dashboardSidebar");

    if (menuToggle && sidebar) {
        menuToggle.addEventListener("click", () => {
            sidebar.classList.toggle("show");
        });
    }

    // =====================================
    // SUBMENU
    // =====================================

    const menuButton = document.getElementById("productsMenuToggle");

    if (menuButton) {
        menuButton.addEventListener("click", () => {
            const group = menuButton.closest(".nav-group");
            const isOpen = group.classList.toggle("open");
            menuButton.setAttribute("aria-expanded", isOpen);
        });
    }

    // =====================================
    // GET PRODUCT ID
    // =====================================

    const params = new URLSearchParams(window.location.search);
    const productId = Number(params.get("id"));

    if (!productId) {
        showError("Invalid product ID.");
        return;
    }

    let product = null;
    let newImages = [];

    // =====================================
    // CSRF TOKEN
    // =====================================

    function getCookie(name) {
        const cookies = document.cookie.split(";");

        for (let cookie of cookies) {
            cookie = cookie.trim();

            if (cookie.startsWith(name + "=")) {
                return decodeURIComponent(
                    cookie.substring(name.length + 1)
                );
            }
        }

        return null;
    }

    async function getCSRFToken() {

        await fetch("/store/seller/products/csrf/", {
            credentials: "same-origin"
        });

        return getCookie("csrftoken");
    }

    // =====================================
    // ERROR DISPLAY
    // =====================================

    function showError(message) {

        form.innerHTML = `
            <div class="edit-error">
                <h2>Product not found</h2>
                <p>${message}</p>
                <br>
                <a href="my_products.html">
                    ← Back to My Products
                </a>
            </div>
        `;
    }

    // =====================================
    // SET FORM VALUES
    // =====================================

    function setValue(id, value) {

        const element = document.getElementById(id);

        if (element) {
            element.value = value ?? "";
        }
    }

    // =====================================
    // LOAD PRODUCT FROM DJANGO
    // =====================================

    async function loadProduct() {

        try {

            const response = await fetch(
                "/store/seller/products/get/",
                {
                    method: "GET",
                    credentials: "same-origin"
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Unable to load products.");
            }

            product = data.products.find(
                item => Number(item.id) === productId
            );

            if (!product) {
                showError("We couldn't find this product.");
                return false;
            }

            // Fill fields

            setValue("productName", product.name);
            setValue("productDescription", product.description);
            setValue("productCategory", product.category);
            setValue("productSubcategory", product.subcategory);
            setValue("sellingPrice", product.selling_price);
            setValue("originalPrice", product.original_price);
            setValue("stockQuantity", product.stock_quantity);
            setValue("productSku", product.sku);
            setValue("productMaterial", product.material);
            setValue("productWeight", product.weight);
            setValue("productDimensions", product.dimensions);
            setValue("productTags", product.tags);

            displayExistingImages();

            return true;

        } catch (error) {

            console.error("Load product error:", error);
            showError(error.message || "Unable to load product.");
            return false;

        }
    }

    // =====================================
    // DISPLAY EXISTING IMAGES
    // =====================================

    function displayExistingImages() {

        if (!currentPreview) return;

        currentPreview.innerHTML = "";

        const existingImages = product.images || [];

        if (existingImages.length === 0) {
            currentPreview.innerHTML =
                '<p class="edit-page-note">No existing product images.</p>';
            return;
        }

        existingImages.forEach((imageUrl, index) => {

            const item = document.createElement("div");
            item.className = "preview-item";

            const img = document.createElement("img");

            img.src = imageUrl;
            img.alt = `Product image ${index + 1}`;

            item.appendChild(img);
            currentPreview.appendChild(item);

        });
    }

    // =====================================
    // SELECT NEW IMAGES
    // =====================================

    if (imageInput) {

        imageInput.addEventListener("change", () => {

            const files = Array.from(imageInput.files);

            const existingCount = (product.images || []).length;

            if (existingCount + files.length > 5) {
                alert(
                    `You can have a maximum of 5 images. ` +
                    `${existingCount} existing image(s) already uploaded.`
                );

                imageInput.value = "";
                newImages = [];

                if (newPreview) newPreview.innerHTML = "";

                return;
            }

            for (const file of files) {

                if (!file.type.startsWith("image/")) {
                    alert("Please select image files only.");
                    imageInput.value = "";
                    return;
                }

                if (file.size > 5 * 1024 * 1024) {
                    alert(file.name + " exceeds the 5 MB limit.");
                    imageInput.value = "";
                    return;
                }
            }

            newImages = files;

            if (newPreview) {
                newPreview.innerHTML = "";
            }

            newImages.forEach(file => {

                const reader = new FileReader();

                reader.onload = event => {

                    const item = document.createElement("div");
                    item.className = "preview-item";

                    const img = document.createElement("img");

                    img.src = event.target.result;
                    img.alt = file.name;

                    item.appendChild(img);

                    if (newPreview) {
                        newPreview.appendChild(item);
                    }

                };

                reader.readAsDataURL(file);

            });

        });
    }

    // =====================================
    // SAVE CHANGES TO DJANGO
    // =====================================

    form.addEventListener("submit", async event => {

        event.preventDefault();

        if (!form.reportValidity()) return;

        const submitButton = form.querySelector(
            'button[type="submit"], input[type="submit"]'
        );

        try {

            if (submitButton) {
                submitButton.disabled = true;
            }

            const formData = new FormData();

            formData.append(
                "productName",
                document.getElementById("productName").value.trim()
            );

            formData.append(
                "description",
                document.getElementById("productDescription").value.trim()
            );

            formData.append(
                "category",
                document.getElementById("productCategory").value
            );

            formData.append(
                "subcategory",
                document.getElementById("productSubcategory").value.trim()
            );

            formData.append(
                "sellingPrice",
                document.getElementById("sellingPrice").value
            );

            formData.append(
                "originalPrice",
                document.getElementById("originalPrice").value
            );

            formData.append(
                "stockQuantity",
                document.getElementById("stockQuantity").value
            );

            formData.append(
                "sku",
                document.getElementById("productSku").value.trim()
            );

            formData.append(
                "material",
                document.getElementById("productMaterial").value.trim()
            );

            formData.append(
                "weight",
                document.getElementById("productWeight").value.trim()
            );

            formData.append(
                "dimensions",
                document.getElementById("productDimensions").value.trim()
            );

            formData.append(
                "tags",
                document.getElementById("productTags").value.trim()
            );

            // Preserve current making status
            formData.append(
                "makingStatus",
                product.making_status || "not_started"
            );

            // Add new images
            newImages.forEach(file => {
                formData.append("productImages", file);
            });

            const csrfToken = await getCSRFToken();

            if (!csrfToken) {
                throw new Error("CSRF token missing. Please refresh the page.");
            }

            const response = await fetch(
                `/store/seller/products/${productId}/edit/`,
                {
                    method: "POST",
                    headers: {
                        "X-CSRFToken": csrfToken
                    },
                    credentials: "same-origin",
                    body: formData
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || "Unable to update product."
                );
            }

            alert("Product updated successfully!");

            window.location.href = "my_products.html";

        } catch (error) {

            console.error("Update product error:", error);

            alert(error.message || "Unable to save product changes.");

        } finally {

            if (submitButton) {
                submitButton.disabled = false;
            }

        }

    });

    // =====================================
    // INITIALIZE
    // =====================================

    await loadProduct();

});
