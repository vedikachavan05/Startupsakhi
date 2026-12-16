
/* =========================================
   STARTUPSAKHI — MY PRODUCTS JAVASCRIPT
========================================= */

document.addEventListener("DOMContentLoaded", () => {

  const grid = document.getElementById("myProductsGrid");
  const emptyState = document.getElementById("emptyProducts");

  const searchInput = document.getElementById("searchProducts");
  const categoryFilter = document.getElementById("categoryFilter");
  const statusFilter = document.getElementById("statusFilter");

  const modeMessage = document.getElementById("modeMessage");

  const imagePath = "../../assets/seller_dashboard/images/";

  let products = [];

  try {
    products = JSON.parse(
      localStorage.getItem("startupSakhiProducts") || "[]"
    );

    if (!Array.isArray(products)) products = [];

  } catch (error) {
    products = [];
  }

  const params = new URLSearchParams(window.location.search);
  const mode = params.get("mode");

  // SAVE PRODUCTS

  function saveProducts() {
    localStorage.setItem(
      "startupSakhiProducts",
      JSON.stringify(products)
    );
  }

  // MOBILE SIDEBAR

  const menuToggle = document.getElementById("menuToggle");
  const sidebar = document.getElementById("dashboardSidebar");

  if (menuToggle && sidebar) {
    menuToggle.addEventListener("click", () => {
      sidebar.classList.toggle("show");
    });
  }

  // SUBMENU

  const menuButton = document.getElementById("productsMenuToggle");

  if (menuButton) {
    menuButton.addEventListener("click", () => {
      const group = menuButton.closest(".nav-group");
      const open = group.classList.toggle("open");
      menuButton.setAttribute("aria-expanded", open);
    });
  }

  // MODE MESSAGE

  if (modeMessage) {
    if (mode === "edit") {
      modeMessage.textContent =
        "Select a product below to edit its details.";
    } else if (mode === "remove") {
      modeMessage.textContent =
        "Select a product below to remove it from your store.";
    }
  }

  // STOCK STATUS

  function getStockStatus(quantity) {

    const stock = Number(quantity) || 0;

    if (stock === 0) {
      return {
        text: "Out of Stock",
        className: "stock-out"
      };
    }

    if (stock <= 4) {
      return {
        text: "Low Stock",
        className: "stock-low"
      };
    }

    return {
      text: "In Stock",
      className: "stock-available"
    };
  }

  // UPDATE SUMMARY

  function updateSummary() {

    document.getElementById("totalProducts").textContent =
      products.length;

    document.getElementById("publishedProducts").textContent =
      products.filter(p => p.status === "published").length;

    document.getElementById("draftProducts").textContent =
      products.filter(p => p.status === "draft").length;

  }

  // DISPLAY PRODUCTS

  function displayProducts() {

    grid.innerHTML = "";

    const search = searchInput.value.toLowerCase();
    const category = categoryFilter.value;
    const status = statusFilter.value;

    const filteredProducts = products.filter(product => {

      const matchesSearch =
        (product.productName || "").toLowerCase().includes(search);

      const matchesCategory =
        category === "all" || product.category === category;

      const matchesStatus =
        status === "all" || product.status === status;

      return matchesSearch && matchesCategory && matchesStatus;

    });

    emptyState.hidden = filteredProducts.length > 0;
    grid.style.display = filteredProducts.length ? "grid" : "none";

    filteredProducts.forEach(product => {

      const card = document.createElement("article");
      card.className = "manage-product-card";

      // IMAGE

      const imageContainer = document.createElement("div");
      imageContainer.className = "manage-product-image";

      const uploadedImage = product.imageData?.[0]?.data;
      const imageName = product.imageNames?.[0];

      if (uploadedImage) {

        const img = document.createElement("img");
        img.src = uploadedImage;
        img.alt = product.productName || "Product";

        img.addEventListener("error", () => {
          imageContainer.textContent = "Product photo unavailable";
        });

        imageContainer.appendChild(img);

      } else if (imageName && !imageName.startsWith("data:")) {

        const img = document.createElement("img");
        img.src = imagePath + imageName;
        img.alt = product.productName || "Product";

        img.addEventListener("error", () => {
          imageContainer.textContent = "Product photo unavailable";
        });

        imageContainer.appendChild(img);

      } else {
        imageContainer.textContent = "Product photo";
      }

      // PRODUCT INFORMATION

      const info = document.createElement("div");
      info.className = "manage-product-info";

      const name = document.createElement("h3");
      name.textContent = product.productName || "Untitled Product";

      const categoryText = document.createElement("p");
      categoryText.className = "manage-product-category";
      categoryText.textContent = product.category || "Uncategorised";

      const price = document.createElement("p");
      price.className = "manage-product-price";
      price.textContent = "₹" +
        Number(product.sellingPrice || 0).toLocaleString("en-IN");

      // PUBLISHED / DRAFT STATUS

      const meta = document.createElement("div");
      meta.className = "manage-product-meta";

      const publicationStatus = document.createElement("span");
      publicationStatus.className =
        "product-status " +
        (product.status === "draft" ? "status-draft" : "status-published");

      publicationStatus.textContent =
        product.status === "draft" ? "Draft" : "Published";

      meta.appendChild(publicationStatus);

      // STOCK STATUS

      const stockStatus = getStockStatus(product.stockQuantity);

      const stockBadge = document.createElement("span");
      stockBadge.className =
        "stock-status " + stockStatus.className;

      stockBadge.textContent = stockStatus.text;

      meta.appendChild(stockBadge);

      // STOCK QUANTITY EDITOR

      const stockEditor = document.createElement("div");
      stockEditor.className = "stock-editor";

      const stockLabel = document.createElement("label");
      stockLabel.textContent = "Stock Quantity";

      const stockInput = document.createElement("input");
      stockInput.type = "number";
      stockInput.min = "0";
      stockInput.step = "1";
      stockInput.value = Number(product.stockQuantity) || 0;
      stockInput.className = "stock-input";

      const saveStockButton = document.createElement("button");
      saveStockButton.type = "button";
      saveStockButton.className = "save-stock-btn";
      saveStockButton.textContent = "Update Stock";

      saveStockButton.addEventListener("click", () => {

        const newStock = Number(stockInput.value);

        if (
          stockInput.value.trim() === "" ||
          !Number.isInteger(newStock) ||
          newStock < 0
        ) {
          alert("Please enter a valid stock quantity.");
          return;
        }

        product.stockQuantity = newStock;

        saveProducts();
        displayProducts();

      });

      stockEditor.appendChild(stockLabel);
      stockEditor.appendChild(stockInput);
      stockEditor.appendChild(saveStockButton);

      // ACTIVE / INACTIVE STATUS

      // Existing products are Active by default.
      if (product.isActive === undefined) {
        product.isActive = true;
      }

      const activeSection = document.createElement("div");
      activeSection.className = "active-section";

      const activeLabel = document.createElement("span");
      activeLabel.className = product.isActive
        ? "active-label"
        : "inactive-label";

      activeLabel.textContent = product.isActive
        ? "Active"
        : "Inactive";

      const toggleButton = document.createElement("button");
      toggleButton.type = "button";
      toggleButton.className = "toggle-active-btn";

      toggleButton.textContent = product.isActive
        ? "Deactivate"
        : "Activate";

      toggleButton.addEventListener("click", () => {

        product.isActive = !product.isActive;

        saveProducts();
        displayProducts();

      });

      activeSection.appendChild(activeLabel);
      activeSection.appendChild(toggleButton);

      // ADD INFORMATION

      info.appendChild(name);
      info.appendChild(categoryText);
      info.appendChild(price);
      info.appendChild(meta);
      info.appendChild(stockEditor);
      info.appendChild(activeSection);

      // ACTION BUTTONS

      const actions = document.createElement("div");
      actions.className = "manage-product-actions";

      const editButton = document.createElement("button");
      editButton.className = "edit-btn";
      editButton.textContent = "Edit Product";

      editButton.addEventListener("click", () => {
        window.location.href =
          "edit_product.html?id=" + encodeURIComponent(product.id);
      });

      const removeButton = document.createElement("button");
      removeButton.className = "remove-btn";
      removeButton.textContent = "Remove";

      removeButton.addEventListener("click", () => {

        const confirmed = confirm(
          "Are you sure you want to remove " +
          (product.productName || "this product") + "?"
        );

        if (!confirmed) return;

        products = products.filter(p => p.id !== product.id);

        saveProducts();
        updateSummary();
        displayProducts();

      });

      if (mode === "edit") {
        actions.appendChild(editButton);

      } else if (mode === "remove") {
        actions.appendChild(removeButton);

      } else {
        actions.appendChild(editButton);
        actions.appendChild(removeButton);
      }

      // FINAL CARD

      card.appendChild(imageContainer);
      card.appendChild(info);
      card.appendChild(actions);

      grid.appendChild(card);

    });

  }

  // FILTER EVENTS

  searchInput.addEventListener("input", displayProducts);
  categoryFilter.addEventListener("change", displayProducts);
  statusFilter.addEventListener("change", displayProducts);

  updateSummary();
  displayProducts();

});


/* =========================================
   PRODUCT INVENTORY TABLE
========================================= */

function renderInventoryTable() {
  const tableBody = document.getElementById("inventoryTableBody");

  if (!tableBody) return;

  const products = JSON.parse(
    localStorage.getItem("startupSakhiProducts") || "[]"
  );

  if (products.length === 0) {
    tableBody.innerHTML = `
      <tr>
        <td colspan="6" class="inventory-empty">
          No products added yet.
        </td>
      </tr>
    `;
    return;
  }

  tableBody.innerHTML = products.map(product => {

    const stock = Number(product.stockQuantity) || 0;

    let stockStatus = "In Stock";
    let stockClass = "inventory-in-stock";

    if (stock === 0) {
      stockStatus = "Out of Stock";
      stockClass = "inventory-out-stock";
    } else if (stock <= 4) {
      stockStatus = "Low Stock";
      stockClass = "inventory-low-stock";
    }

    const makingStatus = product.makingStatus || "Not Started";

    return `
      <tr>
        <td>
          <span class="inventory-product-name">
            ${escapeInventoryText(product.productName)}
          </span>
          <span class="inventory-product-sku">
            SKU: ${escapeInventoryText(product.sku || "Not assigned")}
          </span>
        </td>

        <td>₹${Number(product.sellingPrice || 0).toLocaleString("en-IN")}</td>

        <td>${stock}</td>

        <td>
          <span class="inventory-stock-badge ${stockClass}">
            ${stockStatus}
          </span>
        </td>

        <td>
          <select
            class="making-status-select"
            data-product-id="${product.id}"
            aria-label="Making status"
          >
            <option value="Not Started" ${makingStatus === "Not Started" ? "selected" : ""}>
              Not Started
            </option>
            <option value="In Production" ${makingStatus === "In Production" ? "selected" : ""}>
              In Production
            </option>
            <option value="Ready" ${makingStatus === "Ready" ? "selected" : ""}>
              Ready
            </option>
          </select>
        </td>

        <td>
          <button
            type="button"
            class="inventory-action-btn"
            onclick="window.location.href='edit_product.html?id=${encodeURIComponent(product.id)}'"
          >
            Edit
          </button>
        </td>
      </tr>
    `;
  }).join("");
}

function escapeInventoryText(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

// Save making status whenever it changes
document.addEventListener("change", function(event) {

  if (!event.target.classList.contains("making-status-select")) return;

  const productId = event.target.dataset.productId;
  const newStatus = event.target.value;

  const products = JSON.parse(
    localStorage.getItem("startupSakhiProducts") || "[]"
  );

  const product = products.find(
    item => String(item.id) === String(productId)
  );

  if (product) {
    product.makingStatus = newStatus;

    localStorage.setItem(
      "startupSakhiProducts",
      JSON.stringify(products)
    );
  }
});

// Display inventory when the page loads
renderInventoryTable();
