/**
 * StartupSakhi - Seller Category Onboarding Script
 * Handles category card selection, dynamic item dropdown population,
 * and form submission.
 */

document.addEventListener("DOMContentLoaded", () => {
  // 1. Mapping of each category to its selectable items/specialties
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

  // 2. DOM Element References
  const categoryCards = document.querySelectorAll(".category-card");
  const chosenCategoryInput = document.getElementById("chosenCategory");
  const itemSelect = document.getElementById("itemSelect");
  const specificForm = document.getElementById("specificForm");
  const btnContinue = document.getElementById("btnContinue");
  const btnBack = document.getElementById("btnBack");

  /**
   * Populates the 'Select Item / Specialty' dropdown based on chosen category
   * @param {string} categoryName 
   */
  function updateItemDropdown(categoryName) {
    const items = categoryItemsMap[categoryName] || ["General Item"];
    itemSelect.innerHTML = ""; // Clear existing options

    // Default placeholder option
    const placeholderOption = document.createElement("option");
    placeholderOption.value = "";
    placeholderOption.textContent = "-- Select an item --";
    placeholderOption.disabled = true;
    placeholderOption.selected = true;
    itemSelect.appendChild(placeholderOption);

    // Add category-specific options
    items.forEach((item) => {
      const option = document.createElement("option");
      option.value = item;
      option.textContent = item;
      itemSelect.appendChild(option);
    });
  }

  /**
   * Handles selecting a category card
   * @param {HTMLElement} selectedCard 
   */
  function selectCategory(selectedCard) {
    // Remove 'selected' class from all cards
    categoryCards.forEach((card) => card.classList.remove("selected"));

    // Highlight clicked card
    selectedCard.classList.add("selected");

    // Update the 'Chosen Category' input field & dropdown list
    const categoryName = selectedCard.getAttribute("data-category");
    chosenCategoryInput.value = categoryName;
    updateItemDropdown(categoryName);
  }

  // 3. Attach click & keyboard events to all category cards
  categoryCards.forEach((card) => {
    card.addEventListener("click", () => selectCategory(card));

    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        selectCategory(card);
      }
    });
  });

  // 4. Initialize dropdown for default selected category ('Homemade Food')
  updateItemDropdown(chosenCategoryInput.value);

  // 5. Handle 'Proceed' button inside the 'Make it more specific' form
  specificForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const chosenCategory = chosenCategoryInput.value;
    const chosenItem = itemSelect.value;

    if (!chosenItem) {
      alert("Please select an item from the list before proceeding.");
      itemSelect.focus();
      return;
    }

    alert(`Saved selection:\nCategory: ${chosenCategory}\nItem: ${chosenItem}`);
  });

  // 6. Handle main 'Continue' button
  btnContinue.addEventListener("click", () => {
    const chosenCategory = chosenCategoryInput.value;
    const chosenItem = itemSelect.value;

    if (!chosenItem) {
      alert("Please choose an item in the 'Make it more specific' form first.");
      itemSelect.focus();
      return;
    }

    // Replace with your Step 2 (Account) page redirect
    console.log("Proceeding to Step 2:", { chosenCategory, chosenItem });
    alert(`Moving to Step 2 (Account) with ${chosenCategory} → ${chosenItem}`);
  });

  // 7. Handle 'Back' button
  btnBack.addEventListener("click", () => {
    window.history.back();
  });
});