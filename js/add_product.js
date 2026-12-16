
/* =====================================================
   STARTUPSAKHI — ADD PRODUCT JAVASCRIPT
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

  // 3. IMAGE UPLOAD AND PREVIEW

  const imageInput = document.getElementById("productImages");
  const imagePreview = document.getElementById("imagePreview");
  const uploadArea = document.querySelector(".upload-area");

  let selectedFiles = [];

  function renderImagePreviews() {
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

  imageInput.addEventListener("change", () => {
    addImages(imageInput.files);
  });

  // Drag and drop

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

  // 4. CONVERT IMAGES INTO COMPRESSED DATA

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

          // White background for transparent images
          context.fillStyle = "#ffffff";
          context.fillRect(0, 0, width, height);

          context.drawImage(img, 0, 0, width, height);

          const imageData = canvas.toDataURL("image/jpeg", 0.70);

          resolve({
            name: file.name,
            data: imageData
          });
        };

        img.onerror = reject;
        img.src = event.target.result;
      };

      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  // 5. COLLECT PRODUCT INFORMATION

  const productForm = document.getElementById("addProductForm");

  function getProductData(status, imageData) {
    return {
      id: Date.now(),

      productName:
        document.getElementById("productName").value.trim(),

      description:
        document.getElementById("productDescription").value.trim(),

      category:
        document.getElementById("productCategory").value,

      subcategory:
        document.getElementById("productSubcategory").value.trim(),

      sellingPrice:
        Number(document.getElementById("sellingPrice").value) || 0,

      originalPrice:
        Number(document.getElementById("originalPrice").value) || 0,

      stockQuantity:
        Number(document.getElementById("stockQuantity").value) || 0,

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

      // Keep filenames and save actual image data
      imageNames: selectedFiles.map(file => file.name),
      imageData: imageData,

      status: status,
      createdAt: new Date().toISOString()
    };
  }

  // 6. SAVE PRODUCT

  async function saveProduct(status) {
    try {
      // Convert all selected images before saving
      const imageData = await Promise.all(
        selectedFiles.map(file => convertImageToData(file))
      );

      const product = getProductData(status, imageData);

      let savedProducts = [];

      savedProducts = JSON.parse(
        localStorage.getItem("startupSakhiProducts") || "[]"
      );

      if (!Array.isArray(savedProducts)) {
        savedProducts = [];
      }

      savedProducts.push(product);

      localStorage.setItem(
        "startupSakhiProducts",
        JSON.stringify(savedProducts)
      );

      alert(
        status === "draft"
          ? "Product saved as draft!"
          : "Product published successfully!"
      );

      if (status === "published") {
        productForm.reset();
        selectedFiles = [];
        imagePreview.innerHTML = "";
        updateInputFiles();
      }

    } catch (error) {
      console.error("Product save error:", error);

      alert(
        "Unable to save product images. Storage may be full. Please try fewer or smaller images."
      );
    }
  }

  // 7. SAVE AS DRAFT

  const saveDraftBtn = document.getElementById("saveDraftBtn");

  saveDraftBtn.addEventListener("click", () => {
    saveProduct("draft");
  });

  // 8. PUBLISH PRODUCT

  productForm.addEventListener("submit", event => {
    event.preventDefault();

    if (!productForm.reportValidity()) {
      return;
    }

    saveProduct("published");
  });

});
