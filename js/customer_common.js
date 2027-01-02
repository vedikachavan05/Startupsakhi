
(function () {

    // =============================================
    // MOBILE MENU
    // =============================================

    var menuToggle = document.getElementById("menuToggle");
    var siteNav = document.getElementById("siteNav");

    if (menuToggle && siteNav) {
        menuToggle.addEventListener("click", function () {
            siteNav.classList.toggle("open");
        });
    }

    // =============================================
    // DATABASE CART COUNT
    // =============================================

    var cartCount = document.getElementById("cartCount");

    async function updateCartCount() {

        if (!cartCount) return;

        try {

            const response = await fetch(
                "/store/customer/cart/get/",
                {
                    method: "GET",
                    credentials: "same-origin"
                }
            );

            if (response.redirected) {
                cartCount.textContent = "0";
                return;
            }

            const data = await response.json();

            if (response.ok && data.success) {
                cartCount.textContent = data.count || 0;
            } else {
                cartCount.textContent = "0";
            }

        } catch (error) {

            console.error("Cart count error:", error);
            cartCount.textContent = "0";

        }
    }

    updateCartCount();

    // Refresh count when user returns to the page
    window.addEventListener("pageshow", updateCartCount);

})();
