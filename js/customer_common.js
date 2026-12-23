(function () {
  // Mobile menu
  var menuToggle = document.getElementById("menuToggle");
  var siteNav = document.getElementById("siteNav");

  if (menuToggle && siteNav) {
    menuToggle.addEventListener("click", function () {
      siteNav.classList.toggle("open");
    });
  }

  // Cart count (reads an array saved in localStorage under "cart")
  var cartCount = document.getElementById("cartCount");

  if (cartCount) {
    try {
      var cart = JSON.parse(localStorage.getItem("cart")) || [];
      cartCount.textContent = cart.length;
    } catch (e) {
      cartCount.textContent = "0";
    }
  }
})();