
/* =========================================
   STARTUPSAKHI — EDIT PRODUCT JAVASCRIPT
========================================= */

document.addEventListener("DOMContentLoaded", () => {

  const form = document.getElementById("editProductForm");
  const imageInput = document.getElementById("productImages");
  const currentPreview = document.getElementById("currentImagePreview");
  const newPreview = document.getElementById("newImagePreview");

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
      const isOpen = group.classList.toggle("open");
      menuButton.setAttribute("aria-expanded", isOpen);
    });
  }

  // GET PRODUCT ID

  const params = new URLSearchParams(window.location.search);
  const productId = Number(params.get("id"));

  let products = [];

  try {
    products = JSON.parse(
      localStorage.getItem("startupSakhiProducts") || "[]"
    );

    if (!Array.isArray(products)) products = [];

  } catch (error) {
    products = [];
  }

  const product = products.find(
    item => Number(item.id) === productId
  );

  if (!product || !productId) {
    form.innerHTML = `
      <div class="edit-error">
        <h2>Product not found</h2>
        <p>We couldn't find this product. Please return to My Products.</p>
        <br>
        <a href="my_products.html">← Back to My Products</a>
      </div>
    `;
    return;
  }

  // FILL FORM FIELDS

  function setValue(id, value) {
    document.getElementById(id).value = value ?? "";
  }

  setValue("productName", product.productName);
  setValue("productDescription", product.description);
  setValue("productCategory", product.category);
  setValue("productSubcategory", product.subcategory);
  setValue("sellingPrice", product.sellingPrice);
  setValue("originalPrice", product.originalPrice);
  setValue("stockQuantity", product.stockQuantity);
  setValue("productSku", product.sku);
  setValue("productMaterial", product.material);
  setValue("productWeight", product.weight);
  setValue("productDimensions", product.dimensions);
  setValue("productTags", (product.tags || []).join(", "));

  // DISPLAY EXISTING IMAGES

  function displayExistingImages() {

    currentPreview.innerHTML = "";

    const existingImages = product.imageData || [];

    if (existingImages.length === 0) {
      currentPreview.innerHTML =
        '<p class="edit-page-note">No existing product images.</p>';
      return;
    }

    existingImages.forEach(image => {

      const item = document.createElement("div");
      item.className = "preview-item";

      const img = document.createElement("img");
      img.src = image.data;
      img.alt = image.name;

      item.appendChild(img);

      const label = document.createElement("span");
      label.className = "current-image-label";
      label.textContent = image.name;

      item.appendChild(label);
      currentPreview.appendChild(item);

    });

  }

  displayExistingImages();

  // CONVERT IMAGE TO BASE64

  function convertImageToData(file) {

    return new Promise((resolve, reject) => {

      const reader = new FileReader();

      reader.onload = event => {

        const img = new Image();

        img.onload = () => {

          const canvas = document.createElement("canvas");

          const maxSize = 1000;
          let width = img.width;
          let height = img.height;

          if (width > height && width > maxSize) {
            height = Math.round(height * maxSize / width);
            width = maxSize;
          } else if (height > maxSize) {
            width = Math.round(width * maxSize / height);
            height = maxSize;
          }

          canvas.width = width;
          canvas.height = height;

          const context = canvas.getContext("2d");

          context.fillStyle = "#ffffff";
          context.fillRect(0, 0, width, height);

          context.drawImage(img, 0, 0, width, height);

          resolve({
            name: file.name,
            data: canvas.toDataURL("image/jpeg", 0.70)
          });

        };

        img.onerror = reject;
        img.src = event.target.result;

      };

      reader.onerror = reject;
      reader.readAsDataURL(file);

    });

  }

  // SELECT NEW IMAGES

  let newImages = [];

  imageInput.addEventListener("change", () => {

    const files = Array.from(imageInput.files);

    if (files.length > 5) {
      alert("Please select a maximum of 5 images.");
      imageInput.value = "";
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
    newPreview.innerHTML = "";

    newImages.forEach(file => {

      const reader = new FileReader();

      reader.onload = event => {

        const item = document.createElement("div");
        item.className = "preview-item";

        const img = document.createElement("img");
        img.src = event.target.result;
        img.alt = file.name;

        item.appendChild(img);
        newPreview.appendChild(item);

      };

      reader.readAsDataURL(file);

    });

  });

  // SAVE CHANGES

  form.addEventListener("submit", async event => {

    event.preventDefault();

    if (!form.reportValidity()) return;

    try {

      const updatedProduct = {

        ...product,

        productName:
          document.getElementById("productName").value.trim(),

        description:
          document.getElementById("productDescription").value.trim(),

        category:
          document.getElementById("productCategory").value,

        subcategory:
          document.getElementById("productSubcategory").value.trim(),

        sellingPrice:
          Number(document.getElementById("sellingPrice").value),

        originalPrice:
          Number(document.getElementById("originalPrice").value) || 0,

        stockQuantity:
          Number(document.getElementById("stockQuantity").value),

        sku:
          document.getElementById("productSku").value.trim(),

        material:
          document.getElementById("productMaterial").value.trim(),

        weight:
          document.getElementById("productWeight").value.trim(),

        dimensions:
          document.getElementById("productDimensions").value.trim(),

        tags:
          document.getElementById("productTags").value
            .split(",")
            .map(tag => tag.trim())
            .filter(Boolean),

        updatedAt: new Date().toISOString()

      };

      // REPLACE IMAGES ONLY IF NEW IMAGES ARE SELECTED

      if (newImages.length > 0) {

        const imageData = await Promise.all(
          newImages.map(file => convertImageToData(file))
        );

        updatedProduct.imageData = imageData;
        updatedProduct.imageNames = newImages.map(file => file.name);

      }

      // UPDATE EXISTING PRODUCT

      const productIndex = products.findIndex(
        item => Number(item.id) === productId
      );

      if (productIndex === -1) {
        alert("Product could not be updated.");
        return;
      }

      products[productIndex] = updatedProduct;

      localStorage.setItem(
        "startupSakhiProducts",
        JSON.stringify(products)
      );

      alert("Product updated successfully!");

      window.location.href = "my_products.html";

    } catch (error) {

      console.error("Update error:", error);

      alert(
        "Unable to save changes. Storage may be full. Please try smaller images."
      );

    }

  });

});
