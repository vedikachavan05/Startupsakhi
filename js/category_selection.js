
/**
 * StartupSakhi - Seller Category Onboarding Script
 * Handles category selection, dynamic specialties,
 * saving seller selections and navigation to Account page.
 */

document.addEventListener("DOMContentLoaded", () => {

  // 1. Category to specialty mapping
  const categoryItemsMap = {
    "Pottery & Ceramics": [
      "Terracotta Cookware & Pots",
      "Hand-Painted Ceramic Tableware",
      "Decorative Planters & Vases",
      "Clay Diya & Festiveware",
      "Other Pottery Items"
    ],

    "Handicrafts": [
      "Bamboo & Cane Baskets",
      "Wooden Carvings & Boxes",
      "Hand-Painted Toys & Figurines",
      "Macrame & Jute Crafts",
      "Other Handicrafts"
    ],

    "Homemade Food": [
      "Cakes & Desserts",
      "Cookies & Biscuits",
      "Chocolates & Sweets",
      "Snacks & Namkeen",
      "Pickles & Chutneys",
      "Bakery Products",
      "Homemade Masalas",
      "Other Food Items"
    ],

    "Jewellery & Accessories": [
      "Terracotta & Clay Jewellery",
      "Kundan & Festive Sets",
      "Beaded & Thread Bangles",
      "Handmade Earrings & Jhumkas",
      "Other Jewellery"
    ],

    "Textiles & Fashion": [
      "Handloom Sarees & Dupattas",
      "Block-Printed Kurtis & Fabrics",
      "Embroidered Stoles & Shawls",
      "Handmade Bags & Pouches",
      "Other Apparel"
    ],

    "Home Decor": [
      "Scented & Soy Candles",
      "Hand-Painted Wall Plates",
      "Cushion Covers & Table Linen",
      "Brass & Metal Decor",
      "Other Decor Items"
    ],

    "Beauty & Skincare": [
      "Handmade Herbal Soaps",
      "Organic Lip Balms & Scrubs",
      "Natural Hair Oils & Masks",
      "Rosewater & Facial Mists",
      "Other Skincare Products"
    ],

    "Art & Paintings": [
      "Madhubani & Warli Folk Art",
      "Canvas & Watercolor Paintings",
      "Custom Portraits & Illustrations",
      "Resin Art & Coasters",
      "Other Artworks"
    ]
  };


  // 2. DOM Elements
  const categoryCards = document.querySelectorAll(".category-card");
  const chosenCategoryInput = document.getElementById("chosenCategory");
  const itemSelect = document.getElementById("itemSelect");
  const specificForm = document.getElementById("specificForm");
  const btnContinue = document.getElementById("btnContinue");
  const btnBack = document.getElementById("btnBack");


  // 3. Populate specialty dropdown
  function updateItemDropdown(categoryName) {

    const items = categoryItemsMap[categoryName] || [];

    itemSelect.innerHTML = "";

    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = "-- Select an item --";
    placeholder.disabled = true;
    placeholder.selected = true;

    itemSelect.appendChild(placeholder);

    items.forEach(item => {

      const option = document.createElement("option");
      option.value = item;
      option.textContent = item;

      itemSelect.appendChild(option);

    });

  }


  // 4. Category card selection
  function selectCategory(selectedCard) {

    categoryCards.forEach(card => {
      card.classList.remove("selected");
    });

    selectedCard.classList.add("selected");

    const categoryName = selectedCard.dataset.category;

    chosenCategoryInput.value = categoryName;

    // Reset specialty when category changes
    updateItemDropdown(categoryName);

  }


  // 5. Click and keyboard events
  categoryCards.forEach(card => {

    card.addEventListener("click", () => {
      selectCategory(card);
    });

    card.addEventListener("keydown", event => {

      if (event.key === "Enter" || event.key === " ") {

        event.preventDefault();
        selectCategory(card);

      }

    });

  });


  // 6. Initialize selected category
  updateItemDropdown(chosenCategoryInput.value);


  // 7. Save selection and navigate
  function proceedToAccount() {

    const chosenCategory = chosenCategoryInput.value;
    const chosenItem = itemSelect.value;

    if (!chosenCategory) {
      alert("Please select a category.");
      return;
    }

    if (!chosenItem) {
      alert("Please select an item or specialty first.");
      itemSelect.focus();
      return;
    }

    // Save category and specialty for upcoming registration pages
    localStorage.setItem("sellerCategory", chosenCategory);
    localStorage.setItem("sellerSpecialty", chosenItem);

    console.log("Seller selection saved:", {
      category: chosenCategory,
      specialty: chosenItem
    });

    // Navigate to Account Creation Page
    window.location.href = "selleraccount.html";

  }


  // 8. Proceed button inside specific form
  specificForm.addEventListener("submit", event => {

    event.preventDefault();
    proceedToAccount();

  });


  // 9. Main Continue button
  btnContinue.addEventListener("click", proceedToAccount);


  // 10. Back button
  btnBack.addEventListener("click", () => {

    window.history.back();

  });

});
