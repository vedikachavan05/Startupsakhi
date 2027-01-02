
/* =========================================================
   StartupSakhi — Seller Account JavaScript
   Connected to Django Backend
========================================================= */

document.addEventListener("DOMContentLoaded", () => {

    const accountForm = document.getElementById("sellerAccountForm");

    if (!accountForm) return;

    const fullName = document.getElementById("fullName");
    const email = document.getElementById("email");
    const phone = document.getElementById("phone");
    const password = document.getElementById("password");
    const confirmPassword = document.getElementById("confirmPassword");
    const terms = document.getElementById("terms");

    const nameError = document.getElementById("nameError");
    const emailError = document.getElementById("emailError");
    const phoneError = document.getElementById("phoneError");
    const passwordError = document.getElementById("passwordError");
    const confirmError = document.getElementById("confirmError");
    const termsError = document.getElementById("termsError");

    const formMessage = document.getElementById("formMessage");
    const submitButton = accountForm.querySelector('[type="submit"]');


    // =====================================
    // 1. PASSWORD VISIBILITY
    // =====================================

    document.querySelectorAll(".toggle-password").forEach(button => {

        button.addEventListener("click", () => {

            const targetInput = document.getElementById(button.dataset.target);

            if (!targetInput) return;

            const show = targetInput.type === "password";

            targetInput.type = show ? "text" : "password";
            button.textContent = show ? "◎" : "◉";

            button.setAttribute(
                "aria-label",
                show ? "Hide password" : "Show password"
            );

        });

    });


    // =====================================
    // 2. ERROR HELPER
    // =====================================

    function showError(input, errorElement, message) {

        errorElement.textContent = message;
        input.classList.toggle("input-error", Boolean(message));

    }


    function clearErrors() {

        showError(fullName, nameError, "");
        showError(email, emailError, "");
        showError(phone, phoneError, "");
        showError(password, passwordError, "");
        showError(confirmPassword, confirmError, "");

        termsError.textContent = "";
        formMessage.textContent = "";

        formMessage.classList.remove("error-message", "success-message");

    }


    // =====================================
    // 3. VALIDATION
    // =====================================

    function validateName() {

        const value = fullName.value.trim();

        if (value.length < 2) {
            showError(fullName, nameError, "Please enter your full name.");
            return false;
        }

        showError(fullName, nameError, "");
        return true;

    }


    function validateEmail() {

        const value = email.value.trim();
        const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!pattern.test(value)) {
            showError(email, emailError, "Please enter a valid email address.");
            return false;
        }

        showError(email, emailError, "");
        return true;

    }


    function validatePhone() {

        const value = phone.value.replace(/\D/g, "");
        phone.value = value;

        if (!/^[6-9]\d{9}$/.test(value)) {
            showError(phone, phoneError, "Enter a valid 10-digit Indian mobile number.");
            return false;
        }

        showError(phone, phoneError, "");
        return true;

    }


    function validatePassword() {

        const value = password.value;

        if (value.length < 8 || !/\d/.test(value)) {
            showError(
                password,
                passwordError,
                "Use at least 8 characters, including a number."
            );
            return false;
        }

        showError(password, passwordError, "");
        return true;

    }


    function validateConfirmPassword() {

        if (!confirmPassword.value || confirmPassword.value !== password.value) {

            showError(
                confirmPassword,
                confirmError,
                "Passwords do not match."
            );

            return false;

        }

        showError(confirmPassword, confirmError, "");
        return true;

    }


    function validateTerms() {

        if (!terms.checked) {
            termsError.textContent = "Please accept the Terms and Conditions.";
            return false;
        }

        termsError.textContent = "";
        return true;

    }


    // =====================================
    // 4. INPUT EVENTS
    // =====================================

    phone.addEventListener("input", () => {

        phone.value = phone.value.replace(/\D/g, "").slice(0, 10);

        if (phone.value.length === 10) {
            validatePhone();
        } else {
            showError(phone, phoneError, "");
        }

    });


    fullName.addEventListener("input", () => {
        if (fullName.value.trim()) {
            showError(fullName, nameError, "");
        }
    });


    email.addEventListener("input", () => {
        if (email.value.trim()) {
            showError(email, emailError, "");
        }
    });


    password.addEventListener("input", () => {

        if (password.value) validatePassword();

        if (confirmPassword.value) validateConfirmPassword();

    });


    confirmPassword.addEventListener("input", () => {

        if (confirmPassword.value) {
            validateConfirmPassword();
        } else {
            showError(confirmPassword, confirmError, "");
        }

    });


    // =====================================
    // 5. CSRF TOKEN
    // =====================================

    function getCSRFToken() {

        const cookies = document.cookie.split(";");

        for (let cookie of cookies) {

            cookie = cookie.trim();

            if (cookie.startsWith("csrftoken=")) {
                return decodeURIComponent(cookie.substring("csrftoken=".length));
            }

        }

        return null;

    }


    // =====================================
    // 6. SUBMIT FORM TO DJANGO
    // =====================================

    accountForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        clearErrors();

        const valid =
            validateName() &&
            validateEmail() &&
            validatePhone() &&
            validatePassword() &&
            validateConfirmPassword() &&
            validateTerms();

        if (!valid) {

            formMessage.textContent = "Please correct the highlighted fields.";
            formMessage.classList.add("error-message");

            return;

        }


        submitButton.disabled = true;
        submitButton.textContent = "Saving...";


        try {

            // Obtain CSRF cookie
            await fetch("/store/seller/products/csrf/", {
                method: "GET",
                credentials: "same-origin"
            });

            const csrfToken = getCSRFToken();

            if (!csrfToken) {
                throw new Error("Security token unavailable. Please refresh the page.");
            }


            // Send public identity details to Django
            const response = await fetch("/store/seller/profile/save/", {

                method: "POST",

                credentials: "same-origin",

                headers: {
                    "Content-Type": "application/json",
                    "X-CSRFToken": csrfToken
                },

                body: JSON.stringify({

                    fullName: fullName.value.trim(),
                    email: email.value.trim(),
                    phone: phone.value.trim()

                })

            });


            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Unable to save your profile.");
            }


            // Success
            formMessage.textContent = "Your seller identity has been saved!";
            formMessage.classList.add("success-message");

            // Continue to business profile creation
            setTimeout(() => {

                window.location.href = "business_info.html";

            }, 700);


        } catch (error) {

            formMessage.textContent = error.message || "Something went wrong. Please try again.";
            formMessage.classList.add("error-message");

            submitButton.disabled = false;
            submitButton.innerHTML = 'Create Account <span>→</span>';

        }

    });

});
