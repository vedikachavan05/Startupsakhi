
/* =========================================================
   STARTUPSAKHI — MY STORE JAVASCRIPT
========================================================= */

document.addEventListener("DOMContentLoaded", function () {

  /* =====================================================
     1. ELEMENT REFERENCES
  ===================================================== */

  const profileForm = document.getElementById("storeProfileForm");
  const addressForm = document.getElementById("storeAddressForm");
  const socialForm = document.getElementById("storeSocialForm");
  const policyForm = document.getElementById("storePolicyForm");

  const storeName = document.getElementById("storeName");
  const storeCategory = document.getElementById("storeCategory");
  const storeDescription = document.getElementById("storeDescription");

  const storeEmail = document.getElementById("sellerEmail");
  const storePhone = document.getElementById("sellerPhone");

  const logoInput = document.getElementById("storeLogo");
  const coverInput = document.getElementById("storeCover");

  const logoPreview = document.getElementById("logoPreview");
  const coverPreview = document.getElementById("coverPreview");

  const previewStoreName = document.getElementById("previewStoreName");
  const previewCategory = document.getElementById("previewCategory");
  const previewDescription = document.getElementById("previewDescription");

  const displayStoreName = document.getElementById("displayStoreName");
  const displayStoreCategory = document.getElementById("displayStoreCategory");

  const storeInitial = document.getElementById("storeInitial");

  const previewLogo = document.getElementById("previewLogo");
  const previewCover = document.getElementById("previewCover");

  const storeStatusText = document.getElementById("storeStatusText");

  const STORAGE_KEY = "startupsakhi_seller_store";

  let logoObjectUrl = null;
  let coverObjectUrl = null;


  /* =====================================================
     2. STORAGE HELPERS
  ===================================================== */

  function getStoreData() {

    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
    } catch (error) {
      console.error("Unable to read store data:", error);
      return {};
    }

  }


  function saveStoreData(data) {

    try {

      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(data)
      );

      return true;

    } catch (error) {

      console.error("Unable to save store data:", error);

      alert(
        "Unable to save your store information. " +
        "Your browser storage may be full."
      );

      return false;

    }

  }


  function getFormData(form) {

    const data = {};

    new FormData(form).forEach(function (value, key) {
      data[key] = value;
    });

    return data;

  }


  function updateStoredData(newData) {

    const existingData = getStoreData();

    const updatedData = {
      ...existingData,
      ...newData
    };

    return saveStoreData(updatedData);

  }


  /* =====================================================
     3. STORE PROFILE DISPLAY
  ===================================================== */

  function updateStorePreview(data) {

    const name = data.storeName || "My Beautiful Store";

    const category = data.storeCategory || "Handmade & Lifestyle";

    const description =
      data.storeDescription ||
      "Your store description will appear here. Tell your customers what makes your business special.";

    if (previewStoreName) {
      previewStoreName.textContent = name;
    }

    if (previewCategory) {
      previewCategory.textContent = category;
    }

    if (previewDescription) {
      previewDescription.textContent = description;
    }

    if (displayStoreName) {
      displayStoreName.textContent = name;
    }

    if (displayStoreCategory) {
      displayStoreCategory.textContent = category;
    }

    if (storeInitial) {
      storeInitial.textContent = name.charAt(0).toUpperCase();
    }

  }


  /* =====================================================
     4. LIVE FORM PREVIEW
  ===================================================== */

  if (storeName) {

    storeName.addEventListener("input", function () {

      const name = this.value.trim() || "My Beautiful Store";

      if (previewStoreName) {
        previewStoreName.textContent = name;
      }

      if (displayStoreName) {
        displayStoreName.textContent = name;
      }

      if (storeInitial) {
        storeInitial.textContent = name.charAt(0).toUpperCase();
      }

    });

  }


  if (storeCategory) {

    storeCategory.addEventListener("change", function () {

      const category = this.value || "Handmade & Lifestyle";

      if (previewCategory) {
        previewCategory.textContent = category;
      }

      if (displayStoreCategory) {
        displayStoreCategory.textContent = category;
      }

    });

  }


  if (storeDescription) {

    storeDescription.addEventListener("input", function () {

      if (previewDescription) {

        previewDescription.textContent =
          this.value.trim() ||
          "Your store description will appear here.";

      }

    });

  }


  /* =====================================================
     5. STORE INFORMATION SAVE
  ===================================================== */

  if (profileForm) {

    profileForm.addEventListener("submit", function (event) {

      event.preventDefault();

      if (!profileForm.reportValidity()) return;

      const data = getFormData(profileForm);

      if (updateStoredData(data)) {

        updateStorePreview(data);

        alert("Your store information has been saved successfully! ❤️");

      }

    });

  }


  /* =====================================================
     6. ADDRESS SAVE
  ===================================================== */

  if (addressForm) {

    addressForm.addEventListener("submit", function (event) {

      event.preventDefault();

      const data = getFormData(addressForm);

      if (updateStoredData(data)) {

        alert("Your business address has been saved successfully! ❤️");

      }

    });

  }


  /* =====================================================
     7. SOCIAL MEDIA SAVE
  ===================================================== */

  if (socialForm) {

    socialForm.addEventListener("submit", function (event) {

      event.preventDefault();

      const data = getFormData(socialForm);

      if (updateStoredData(data)) {

        alert("Your social media links have been saved! ❤️");

      }

    });

  }


  /* =====================================================
     8. STORE POLICIES SAVE
  ===================================================== */

  if (policyForm) {

    policyForm.addEventListener("submit", function (event) {

      event.preventDefault();

      const data = getFormData(policyForm);

      if (updateStoredData(data)) {

        alert("Your store policies have been saved successfully! ❤️");

      }

    });

  }


  /* =====================================================
     9. IMAGE UPLOAD VALIDATION
  ===================================================== */

  function validateImage(file) {

    if (!file) return false;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp"
    ];

    if (!allowedTypes.includes(file.type)) {

      alert("Please upload a JPG, PNG or WEBP image.");

      return false;

    }

    if (file.size > 5 * 1024 * 1024) {

      alert("Image size should not exceed 5 MB.");

      return false;

    }

    return true;

  }


  /* =====================================================
     10. IMAGE PREVIEW HELPER
  ===================================================== */

  function displayImage(file, container, type) {

    if (!validateImage(file)) return;

    const reader = new FileReader();

    reader.onload = function (event) {

      const imageUrl = event.target.result;

      container.innerHTML = "";

      const image = document.createElement("img");

      image.src = imageUrl;
      image.alt = type === "logo" ? "Store logo preview" : "Store cover preview";

      container.appendChild(image);

      if (type === "logo") {

        if (previewLogo) {

          previewLogo.innerHTML = "";

          const previewImage = document.createElement("img");

          previewImage.src = imageUrl;
          previewImage.alt = "Store logo";

          previewLogo.appendChild(previewImage);

        }

      }

      if (type === "cover") {

        if (previewCover) {

          previewCover.innerHTML = "";

          const previewImage = document.createElement("img");

          previewImage.src = imageUrl;
          previewImage.alt = "Store cover";

          previewCover.appendChild(previewImage);

        }

      }

      const existingData = getStoreData();

      existingData[type === "logo" ? "storeLogo" : "storeCover"] = imageUrl;

      saveStoreData(existingData);

    };

    reader.onerror = function () {

      alert("Unable to read this image. Please try another image.");

    };

    reader.readAsDataURL(file);

  }


  /* =====================================================
     11. STORE LOGO UPLOAD
  ===================================================== */

  if (logoInput) {

    logoInput.addEventListener("change", function () {

      const file = this.files[0];

      if (!file) return;

      displayImage(file, logoPreview, "logo");

      this.value = "";

    });

  }


  /* =====================================================
     12. STORE COVER UPLOAD
  ===================================================== */

  if (coverInput) {

    coverInput.addEventListener("change", function () {

      const file = this.files[0];

      if (!file) return;

      displayImage(file, coverPreview, "cover");

      this.value = "";

    });

  }


  /* =====================================================
     13. REMOVE LOGO
  ===================================================== */

  const removeLogoBtn = document.getElementById("removeLogo");

  if (removeLogoBtn) {

    removeLogoBtn.addEventListener("click", function () {

      if (!confirm("Are you sure you want to remove your store logo?")) {
        return;
      }

      if (logoPreview) {
        logoPreview.innerHTML = "<span>✿</span>";
      }

      if (previewLogo) {
        previewLogo.innerHTML = "✿";
      }

      const data = getStoreData();

      delete data.storeLogo;

      saveStoreData(data);

      alert("Store logo removed.");

    });

  }


  /* =====================================================
     14. REMOVE COVER IMAGE
  ===================================================== */

  const removeCoverBtn = document.getElementById("removeCover");

  if (removeCoverBtn) {

    removeCoverBtn.addEventListener("click", function () {

      if (!confirm("Are you sure you want to remove your cover image?")) {
        return;
      }

      if (coverPreview) {
        coverPreview.innerHTML = "<span>✿ Your Store Banner</span>";
      }

      if (previewCover) {
        previewCover.innerHTML = "<span>Your Store</span>";
      }

      const data = getStoreData();

      delete data.storeCover;

      saveStoreData(data);

      alert("Store cover image removed.");

    });

  }


  /* =====================================================
     15. LOAD SAVED IMAGES
  ===================================================== */

  function loadSavedImages(data) {

    if (data.storeLogo) {

      if (logoPreview) {

        logoPreview.innerHTML = "";

        const image = document.createElement("img");

        image.src = data.storeLogo;
        image.alt = "Store logo";

        logoPreview.appendChild(image);

      }

      if (previewLogo) {

        previewLogo.innerHTML = "";

        const image = document.createElement("img");

        image.src = data.storeLogo;
        image.alt = "Store logo";

        previewLogo.appendChild(image);

      }

    }


    if (data.storeCover) {

      if (coverPreview) {

        coverPreview.innerHTML = "";

        const image = document.createElement("img");

        image.src = data.storeCover;
        image.alt = "Store cover";

        coverPreview.appendChild(image);

      }

      if (previewCover) {

        previewCover.innerHTML = "";

        const image = document.createElement("img");

        image.src = data.storeCover;
        image.alt = "Store cover";

        previewCover.appendChild(image);

      }

    }

  }


  /* =====================================================
     16. LOAD ALL SAVED FORM DATA
  ===================================================== */

  function loadFormData() {

    const data = getStoreData();

    const forms = [
      profileForm,
      addressForm,
      socialForm,
      policyForm
    ];

    forms.forEach(function (form) {

      if (!form) return;

      Object.keys(data).forEach(function (key) {

        const field = form.elements.namedItem(key);

        if (field && typeof data[key] === "string") {
          field.value = data[key];
        }

      });

    });

    updateStorePreview(data);

    loadSavedImages(data);

  }


  /* =====================================================
     17. RESET FORM DATA
  ===================================================== */

  if (profileForm) {

    profileForm.addEventListener("reset", function () {

      setTimeout(function () {

        const data = getStoreData();

        const savedProfile = {
          storeName: data.storeName || "",
          storeCategory: data.storeCategory || "",
          storeDescription: data.storeDescription || ""
        };

        updateStorePreview(savedProfile);

      }, 0);

    });

  }


  /* =====================================================
     18. INITIALIZE PAGE
  ===================================================== */

  loadFormData();

  console.log("StartupSakhi My Store initialized successfully.");

});
