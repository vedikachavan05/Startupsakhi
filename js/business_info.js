
/* =====================================================
   STARTUPSAKHI - BUSINESS INFORMATION PAGE
   Django backend connected
===================================================== */

document.addEventListener("DOMContentLoaded", () => {

    const businessForm = document.getElementById("businessForm");

    const logoInput = document.getElementById("businessLogo");
    const logoPreview = document.getElementById("logoPreview");
    const previewWrapper = document.getElementById("previewWrapper");
    const removeLogo = document.getElementById("removeLogo");

    const businessName = document.getElementById("businessName");
    const businessPhone = document.getElementById("businessPhone");
    const businessDescription = document.getElementById("businessDescription");
    const businessAddress = document.getElementById("businessAddress");

    const charCount = document.getElementById("charCount");
    const submitButton = businessForm.querySelector('button[type="submit"]');

    const defaultLogo =
        "../../assets/category_selection_seller/logo/arcticons_lotus.png";

    let removeExistingLogo = false;

    // =====================================
    // CSRF TOKEN
    // =====================================

    function getCookie(name) {
        let cookieValue = null;

        if (document.cookie) {
            const cookies = document.cookie.split(";");

            cookies.forEach(cookie => {
                cookie = cookie.trim();

                if (cookie.startsWith(name + "=")) {
                    cookieValue = decodeURIComponent(
                        cookie.substring(name.length + 1)
                    );
                }
            });
        }

        return cookieValue;
    }

    // =====================================
    // LOGO PREVIEW
    // =====================================

    logoInput.addEventListener("change", () => {

        const file = logoInput.files[0];

        if (!file) return;

        const allowedTypes = ["image/png", "image/jpeg"];

        if (!allowedTypes.includes(file.type)) {
            alert("Please upload a PNG or JPG image.");
            logoInput.value = "";
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            alert("Logo size must be less than 2MB.");
            logoInput.value = "";
            return;
        }

        removeExistingLogo = false;

        const reader = new FileReader();

        reader.onload = event => {
            logoPreview.src = event.target.result;
            previewWrapper.style.display = "flex";
        };

        reader.readAsDataURL(file);
    });

    // =====================================
    // REMOVE LOGO
    // =====================================

    removeLogo.addEventListener("click", () => {

        logoInput.value = "";
        logoPreview.src = defaultLogo;

        removeExistingLogo = true;

    });

    // =====================================
    // CHARACTER COUNTER
    // =====================================

    businessDescription.addEventListener("input", () => {
        charCount.textContent = businessDescription.value.length;
    });

    // =====================================
    // PHONE VALIDATION
    // =====================================

    businessPhone.addEventListener("input", () => {

        businessPhone.value = businessPhone.value
            .replace(/\D/g, "")
            .slice(0, 10);

    });

    // =====================================
    // LOAD BUSINESS DETAILS FROM DATABASE
    // =====================================

    async function loadBusinessProfile() {

        try {

            const response = await fetch(
                "/store/seller/business-profile/get/",
                {
                    method: "GET",
                    credentials: "same-origin"
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) return;

            const profile = data.profile;
            if (!profile) return;
            businessName.value = profile.business_name || "";
            businessPhone.value = profile.business_phone || "";
            businessDescription.value =
                profile.business_description || "";
            businessAddress.value = profile.business_address || "";

            if (profile.business_logo) {
                logoPreview.src = profile.business_logo;
                previewWrapper.style.display = "flex";
            }

            charCount.textContent = businessDescription.value.length;

        } catch (error) {
            console.error("Could not load business profile:", error);
        }
    }

    loadBusinessProfile();

    // =====================================
    // SAVE BUSINESS DETAILS
    // =====================================

    businessForm.addEventListener("submit", async event => {

        event.preventDefault();

        const name = businessName.value.trim();
        const phone = businessPhone.value.trim();
        const description = businessDescription.value.trim();
        const address = businessAddress.value.trim();

        if (!name || !phone || !description || !address) {
            alert("Please fill in all required fields.");
            return;
        }

        if (!/^[6-9]\d{9}$/.test(phone)) {
            alert("Please enter a valid 10-digit Indian mobile number.");
            businessPhone.focus();
            return;
        }

        if (description.length > 300) {
            alert("Description cannot exceed 300 characters.");
            return;
        }

        const formData = new FormData();

        formData.append("businessName", name);
        formData.append("businessPhone", phone);
        formData.append("businessDescription", description);
        formData.append("businessAddress", address);

        if (logoInput.files.length > 0) {
            formData.append("businessLogo", logoInput.files[0]);
        }

        if (removeExistingLogo) {
            formData.append("removeLogo", "true");
        }

        submitButton.disabled = true;
        submitButton.textContent = "Saving...";

        try {

            const response = await fetch(
                "/store/seller/business-profile/save/",
                {
                    method: "POST",
                    headers: {
                        "X-CSRFToken": getCookie("csrftoken")
                    },
                    body: formData,
                    credentials: "same-origin"
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || "Unable to save business information."
                );
            }

            alert("Business information saved successfully!");

            window.location.href = "compilance.html";

        } catch (error) {

            alert(error.message);
            console.error("Business profile error:", error);

        } finally {

            submitButton.disabled = false;
            submitButton.innerHTML = 'Save &amp; Continue <span>→</span>';

        }

    });

});
