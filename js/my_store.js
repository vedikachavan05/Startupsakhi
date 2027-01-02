
/* =========================================================
   STARTUPSAKHI — MY STORE JAVASCRIPT
   Django Backend Connected
========================================================= */

document.addEventListener("DOMContentLoaded", function () {

    // =====================================
    // 1. ELEMENT REFERENCES
    // =====================================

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

    const removeLogoBtn = document.getElementById("removeLogo");
    const removeCoverBtn = document.getElementById("removeCover");

    const API_URL = "/store/seller/business-profile/";

    let currentLogoUrl = "";
    let currentCoverUrl = "";

    // =====================================
    // 2. CSRF TOKEN
    // =====================================

    function getCSRFToken() {

        const cookie = document.cookie
            .split("; ")
            .find(row => row.startsWith("csrftoken="));

        return cookie ? decodeURIComponent(cookie.split("=")[1]) : "";

    }

    // =====================================
    // 3. API REQUEST
    // =====================================

    async function apiRequest(url, options = {}) {

        const headers = {
            "X-CSRFToken": getCSRFToken(),
            ...options.headers
        };

        const response = await fetch(url, {
            credentials: "same-origin",
            ...options,
            headers
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Something went wrong.");
        }

        return data;

    }

    // =====================================
    // 4. STORE PREVIEW
    // =====================================

    function updateStorePreview(data = {}) {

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

    // =====================================
    // 5. IMAGE DISPLAY
    // =====================================

    function renderImage(url, container, type) {

        if (!container) return;

        container.innerHTML = "";

        if (!url) {

            if (type === "logo") {
                container.innerHTML = "<span>✿</span>";
            } else {
                container.innerHTML = "<span>Your Store</span>";
            }

            return;
        }

        const image = document.createElement("img");

        image.src = url;
        image.alt = type === "logo"
            ? "Store logo"
            : "Store cover";

        container.appendChild(image);

    }

    function updateImages(data) {

        currentLogoUrl = data.business_logo || "";
        currentCoverUrl = data.business_cover || "";

        renderImage(currentLogoUrl, logoPreview, "logo");
        renderImage(currentLogoUrl, previewLogo, "logo");

        renderImage(currentCoverUrl, coverPreview, "cover");
        renderImage(currentCoverUrl, previewCover, "cover");

    }

    // =====================================
    // 6. LOAD SAVED STORE DATA
    // =====================================

    async function loadStoreData() {

        try {

            const data = await apiRequest(
                API_URL + "get/",
                { method: "GET" }
            );

            const profile = data.profile || {};

            // Store information
            if (storeName) {
                storeName.value = profile.business_name || "";
            }

            if (storeCategory) {
                storeCategory.value = profile.business_category || "";
            }

            if (storeDescription) {
                storeDescription.value = profile.business_description || "";
            }

            if (storeEmail) {
                storeEmail.value = profile.business_email || "";
            }

            if (storePhone) {
                storePhone.value = profile.business_phone || "";
            }

            // Address
            setField("businessAddress", profile.business_address);
            setField("businessCity", profile.business_city);
            setField("businessState", profile.business_state);
            setField("businessPincode", profile.business_pincode);
            setField("businessCountry", profile.business_country || "India");

            // Social media
            setField("instagramLink", profile.instagram_link);
            setField("facebookLink", profile.facebook_link);
            setField("websiteLink", profile.website_link);
            setField("youtubeLink", profile.youtube_link);

            // Policies
            setField("shippingPolicy", profile.shipping_policy);
            setField("returnPolicy", profile.return_policy);
            setField("cancellationPolicy", profile.cancellation_policy);

            // Preview
            updateStorePreview({
                storeName: profile.business_name,
                storeCategory: profile.business_category,
                storeDescription: profile.business_description
            });

            // Images
            updateImages(profile);

            console.log("My Store data loaded successfully.");

        } catch (error) {

            console.error("My Store loading error:", error);

            alert("Unable to load your store information. " + error.message);

        }

    }

    function setField(id, value) {

        const field = document.getElementById(id);

        if (field) {
            field.value = value || "";
        }

    }

    // =====================================
    // 7. SAVE FORM DATA
    // =====================================

    async function saveForm(form) {

        if (!form) return;

        if (!form.reportValidity()) return;

        const formData = new FormData(form);

        formData.append("formType", "my_store");

        try {

            const data = await apiRequest(
                API_URL + "save/",
                {
                    method: "POST",
                    body: formData
                }
            );

            alert(data.message || "Store details saved successfully! ❤️");

            await loadStoreData();

        } catch (error) {

            console.error("Store save error:", error);

            alert(error.message);

        }

    }

    // =====================================
    // 8. STORE PROFILE FORM
    // =====================================

    if (profileForm) {

        profileForm.addEventListener("submit", function (event) {

            event.preventDefault();

            saveForm(profileForm);

        });

        profileForm.addEventListener("reset", function () {

            setTimeout(function () {

                updateStorePreview({
                    storeName: storeName?.value,
                    storeCategory: storeCategory?.value,
                    storeDescription: storeDescription?.value
                });

            }, 0);

        });

    }

    // =====================================
    // 9. ADDRESS FORM
    // =====================================

    if (addressForm) {

        addressForm.addEventListener("submit", function (event) {

            event.preventDefault();

            saveForm(addressForm);

        });

    }

    // =====================================
    // 10. SOCIAL MEDIA FORM
    // =====================================

    if (socialForm) {

        socialForm.addEventListener("submit", function (event) {

            event.preventDefault();

            saveForm(socialForm);

        });

    }

    // =====================================
    // 11. STORE POLICIES FORM
    // =====================================

    if (policyForm) {

        policyForm.addEventListener("submit", function (event) {

            event.preventDefault();

            saveForm(policyForm);

        });

    }

    // =====================================
    // 12. LIVE STORE PREVIEW
    // =====================================

    if (storeName) {

        storeName.addEventListener("input", function () {

            updateStorePreview({
                storeName: this.value,
                storeCategory: storeCategory?.value,
                storeDescription: storeDescription?.value
            });

        });

    }

    if (storeCategory) {

        storeCategory.addEventListener("change", function () {

            updateStorePreview({
                storeName: storeName?.value,
                storeCategory: this.value,
                storeDescription: storeDescription?.value
            });

        });

    }

    if (storeDescription) {

        storeDescription.addEventListener("input", function () {

            updateStorePreview({
                storeName: storeName?.value,
                storeCategory: storeCategory?.value,
                storeDescription: this.value
            });

        });

    }

    // =====================================
    // 13. IMAGE VALIDATION
    // =====================================

    function validateImage(file) {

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

    // =====================================
    // 14. UPLOAD STORE IMAGE
    // =====================================

    async function uploadStoreImage(file, fieldName, type) {

        if (!file || !validateImage(file)) return;

        const formData = new FormData();

        formData.append("formType", "my_store");
        formData.append(fieldName, file);

        try {

            const data = await apiRequest(
                API_URL + "save/",
                {
                    method: "POST",
                    body: formData
                }
            );

            await loadStoreData();

            alert(data.message || "Image uploaded successfully! ❤️");

        } catch (error) {

            console.error("Image upload error:", error);

            alert(error.message);

            // Restore the previously saved image
            if (type === "logo") {
                renderImage(currentLogoUrl, logoPreview, "logo");
                renderImage(currentLogoUrl, previewLogo, "logo");
            } else {
                renderImage(currentCoverUrl, coverPreview, "cover");
                renderImage(currentCoverUrl, previewCover, "cover");
            }

        }

    }

    // =====================================
    // 15. STORE LOGO UPLOAD
    // =====================================

    if (logoInput) {

        logoInput.addEventListener("change", function () {

            const file = this.files[0];

            if (!file) return;

            uploadStoreImage(file, "storeLogo", "logo");

            this.value = "";

        });

    }

    // =====================================
    // 16. STORE COVER UPLOAD
    // =====================================

    if (coverInput) {

        coverInput.addEventListener("change", function () {

            const file = this.files[0];

            if (!file) return;

            uploadStoreImage(file, "storeCover", "cover");

            this.value = "";

        });

    }

    // =====================================
    // 17. REMOVE STORE LOGO
    // =====================================

    if (removeLogoBtn) {

        removeLogoBtn.addEventListener("click", async function () {

            if (!confirm("Are you sure you want to remove your store logo?")) {
                return;
            }

            const formData = new FormData();

            formData.append("formType", "my_store");
            formData.append("removeLogo", "true");

            try {

                const data = await apiRequest(
                    API_URL + "save/",
                    {
                        method: "POST",
                        body: formData
                    }
                );

                await loadStoreData();

                alert(data.message || "Store logo removed.");

            } catch (error) {

                alert(error.message);

            }

        });

    }

    // =====================================
    // 18. REMOVE STORE COVER
    // =====================================

    if (removeCoverBtn) {

        removeCoverBtn.addEventListener("click", async function () {

            if (!confirm("Are you sure you want to remove your cover image?")) {
                return;
            }

            const formData = new FormData();

            formData.append("formType", "my_store");
            formData.append("removeCover", "true");

            try {

                const data = await apiRequest(
                    API_URL + "save/",
                    {
                        method: "POST",
                        body: formData
                    }
                );

                await loadStoreData();

                alert(data.message || "Store cover removed.");

            } catch (error) {

                alert(error.message);

            }

        });

    }

    // =====================================
    // 19. INITIALIZE
    // =====================================

    loadStoreData();

    console.log("StartupSakhi My Store Django integration initialized.");

});
