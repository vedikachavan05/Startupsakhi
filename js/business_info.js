
/* =====================================================
   STARTUPSAKHI - BUSINESS INFORMATION PAGE
   Handles logo upload, preview, validation and saving.
   ===================================================== */

document.addEventListener("DOMContentLoaded", () => {

    // 1. GET FORM ELEMENTS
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

    let uploadedLogo = "";


    // 2. BUSINESS LOGO UPLOAD AND PREVIEW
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

        const reader = new FileReader();

        reader.onload = (event) => {
            uploadedLogo = event.target.result;
            logoPreview.src = uploadedLogo;
            previewWrapper.style.display = "flex";
        };

        reader.readAsDataURL(file);
    });


    // 3. REMOVE UPLOADED LOGO
    removeLogo.addEventListener("click", () => {

        uploadedLogo = "";
        logoInput.value = "";

        // Restore the default StartupSakhi logo preview
        logoPreview.src =
            "../../assets/category_selection_seller/logo/arcticons_lotus.png";

    });


    // 4. DESCRIPTION CHARACTER COUNTER
    businessDescription.addEventListener("input", () => {

        charCount.textContent = businessDescription.value.length;

    });


    // 5. ALLOW ONLY DIGITS IN CONTACT NUMBER
    businessPhone.addEventListener("input", () => {

        businessPhone.value = businessPhone.value
            .replace(/\D/g, "")
            .slice(0, 10);

    });


    // 6. LOAD PREVIOUSLY SAVED BUSINESS INFORMATION
    const savedBusiness = localStorage.getItem("sellerBusinessInfo");

    if (savedBusiness) {

        try {
            const data = JSON.parse(savedBusiness);

            businessName.value = data.businessName || "";
            businessPhone.value = data.businessPhone || "";
            businessDescription.value = data.businessDescription || "";
            businessAddress.value = data.businessAddress || "";

            if (data.businessLogo) {
                uploadedLogo = data.businessLogo;
                logoPreview.src = uploadedLogo;
            }

            charCount.textContent = businessDescription.value.length;

        } catch (error) {
            console.error("Could not load saved business information.", error);
        }
    }


    // 7. FORM SUBMISSION AND VALIDATION
    businessForm.addEventListener("submit", (event) => {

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

        // 8. SAVE BUSINESS DETAILS
        const businessData = {
            businessName: name,
            businessPhone: phone,
            businessDescription: description,
            businessAddress: address,
            businessLogo: uploadedLogo
        };

        try {
            localStorage.setItem(
                "sellerBusinessInfo",
                JSON.stringify(businessData)
            );
        } catch (error) {
            alert("Unable to save your information. Please try a smaller logo image.");
            return;
        }

        // 9. MOVE TO COMPLIANCE PAGE
        alert("Business information saved successfully!");

        window.location.href = "compilance.html";

    });

});
