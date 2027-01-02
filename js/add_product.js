
/* =====================================================
   STARTUPSAKHI — ADD PRODUCT JAVASCRIPT
   Django + MySQL Integration
===================================================== */

document.addEventListener("DOMContentLoaded", () => {

  // 1. MOBILE SIDEBAR

  const menuToggle = document.getElementById("menuToggle");
  const sidebar = document.getElementById("dashboardSidebar");

  if (menuToggle && sidebar) {
    menuToggle.addEventListener("click", () => {
      sidebar.classList.toggle("show");
    });
  }

  // 2. MY PRODUCTS SUBMENU

  const productsMenuToggle =
    document.getElementById("productsMenuToggle");

  const productsNavGroup =
    productsMenuToggle?.closest(".nav-group");

  if (productsMenuToggle && productsNavGroup) {
    productsMenuToggle.addEventListener("click", () => {
      const isOpen = productsNavGroup.classList.toggle("open");
      productsMenuToggle.setAttribute("aria-expanded", isOpen);
    });
  }

  // 3. ELEMENTS

  const imageInput = document.getElementById("productImages");
  const imagePreview = document.getElementById("imagePreview");
  const uploadArea = document.querySelector(".upload-area");
  const productForm = document.getElementById("addProductForm");

  const saveDraftBtn = document.getElementById("saveDraftBtn");

  let selectedFiles = [];

  // 4. IMAGE PREVIEW

  function renderImagePreviews() {

    if (!imagePreview) return;

    imagePreview.innerHTML = "";

    selectedFiles.forEach((file, index) => {

      const reader = new FileReader();

      reader.onload = function (event) {

        const previewItem = document.createElement("div");
        previewItem.className = "preview-item";

        const img = document.createElement("img");
        img.src = event.target.result;
        img.alt = file.name;

        const removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.className = "remove-image";
        removeButton.textContent = "×";
        removeButton.setAttribute("aria-label", "Remove image");

        removeButton.addEventListener("click", () => {
          selectedFiles.splice(index, 1);
          updateInputFiles();
          renderImagePreviews();
        });

        previewItem.appendChild(img);
        previewItem.appendChild(removeButton);
        imagePreview.appendChild(previewItem);
      };

      reader.readAsDataURL(file);
    });
  }

  function updateInputFiles() {

    if (!imageInput) return;

    const dataTransfer = new DataTransfer();

    selectedFiles.forEach(file => {
      dataTransfer.items.add(file);
    });

    imageInput.files = dataTransfer.files;
  }

  function addImages(files) {

    const incomingFiles = Array.from(files);

    for (const file of incomingFiles) {

      if (!file.type.startsWith("image/")) {
        alert("Please select image files only.");
        continue;
      }

      if (file.size > 5 * 1024 * 1024) {
        alert(file.name + " exceeds the 5 MB limit.");
        continue;
      }

      if (selectedFiles.length >= 5) {
        alert("You can upload a maximum of 5 images.");
        break;
      }

      if (!selectedFiles.some(existing =>
        existing.name === file.name &&
        existing.size === file.size
      )) {
        selectedFiles.push(file);
      }
    }

    updateInputFiles();
    renderImagePreviews();
  }

  if (imageInput) {
    imageInput.addEventListener("change", () => {
      addImages(imageInput.files);
    });
  }

  // 5. DRAG AND DROP

  if (uploadArea) {

    uploadArea.addEventListener("dragover", event => {
      event.preventDefault();
      uploadArea.classList.add("dragging");
    });

    uploadArea.addEventListener("dragleave", () => {
      uploadArea.classList.remove("dragging");
    });

    uploadArea.addEventListener("drop", event => {
      event.preventDefault();
      uploadArea.classList.remove("dragging");
      addImages(event.dataTransfer.files);
    });
  }

  // 6. CSRF TOKEN

  function getCSRFToken() {

    const cookie = document.cookie
      .split("; ")
      .find(row => row.startsWith("csrftoken="));

    return cookie ? decodeURIComponent(cookie.split("=")[1]) : "";
  }

  // 7. SAVE PRODUCT TO DJANGO

  async function saveProduct(status) {

    try {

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
        document.getElementById("productTags").value
      );

      formData.append("status", status);

      // Add actual image files
      selectedFiles.forEach(file => {
        formData.append("productImages", file);
      });

      await fetch("/store/seller/products/csrf/", {
     credentials: "same-origin"
      });
      const csrfToken = getCSRFToken();

      if (!csrfToken) {
        alert("Security token missing. Please refresh the page and try again.");
        return;
      }

      const response = await fetch("/store/seller/products/add/", {
        method: "POST",
        headers: {
          "X-CSRFToken": csrfToken
        },
        credentials: "same-origin",
        body: formData
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to save product.");
      }

      alert(result.message);

      // Reset after successful publishing
      if (status === "pending") {

        productForm.reset();

        selectedFiles = [];

        if (imagePreview) {
          imagePreview.innerHTML = "";
        }

        updateInputFiles();
      }

    } catch (error) {

      console.error("Product save error:", error);

      alert(error.message || "Something went wrong. Please try again.");
    }
  }

  // 8. SAVE AS DRAFT

  if (saveDraftBtn) {

    saveDraftBtn.addEventListener("click", event => {

      event.preventDefault();

      saveProduct("draft");
    });
  }

  // 9. PUBLISH PRODUCT

  if (productForm) {

    productForm.addEventListener("submit", event => {

      event.preventDefault();

      if (!productForm.reportValidity()) {
        return;
      }

      saveProduct("pending");
    });
  }

});
