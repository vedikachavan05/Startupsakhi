
/* =========================================
   STARTUPSAKHI - INDEX REGISTRATION JS
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    const joinPopup = document.getElementById("join");
    const successPopup = document.getElementById("join-success");
    const registrationForm = document.getElementById("registration-form");

    const successMessage = document.getElementById("success-message");
    const registeredRole = document.getElementById("registered-role");
    const continueButton = document.getElementById("continue-registration");

    // =====================================
    // OPEN REGISTRATION POPUP
    // =====================================

    document.querySelectorAll('a[href="#join"]').forEach(function (link) {

        link.addEventListener("click", function (event) {
            event.preventDefault();

            if (joinPopup) {
                joinPopup.classList.add("show-popup");
                successPopup?.classList.remove("show-popup");
            }
        });

    });

    // =====================================
    // CLOSE POPUPS
    // =====================================

    document.querySelectorAll(".close-button").forEach(function (button) {

        button.addEventListener("click", function (event) {
            event.preventDefault();

            const popup = button.closest(".modal-backdrop");

            if (popup) {
                popup.classList.remove("show-popup");
            }
        });

    });

    // =====================================
    // CLOSE WHEN CLICKING OUTSIDE
    // =====================================

    document.querySelectorAll(".modal-backdrop").forEach(function (popup) {

        popup.addEventListener("click", function (event) {

            if (event.target === popup) {
                popup.classList.remove("show-popup");
            }

        });

    });

    // =====================================
    // REGISTRATION FORM
    // =====================================

    if (registrationForm) {

        registrationForm.addEventListener("submit", async function (event) {

            event.preventDefault();

            const name = document.getElementById("register-name").value.trim();
            const email = document.getElementById("register-email").value.trim();
            const phone = document.getElementById("register-phone").value.trim();
            const password = document.getElementById("register-password").value;
            const confirmPassword = document.getElementById("register-confirm-password").value;
            const role = document.getElementById("register-role").value;

            if (!name || !email || !phone || !password || !confirmPassword || !role) {
                alert("Please fill in all fields.");
                return;
            }

            if (password.length < 8) {
                alert("Password must contain at least 8 characters.");
                return;
            }

            if (password !== confirmPassword) {
                alert("Passwords do not match. Please re-enter your password.");
                return;
            }

            if (!/^[6-9][0-9]{9}$/.test(phone)) {
                alert("Enter a valid 10-digit mobile number.");
                return;
            }

            if (!["customer", "seller"].includes(role)) {
                alert("Invalid account type selected.");
                return;
            }

            const csrfToken = registrationForm.querySelector(
                '[name="csrfmiddlewaretoken"]'
            )?.value;

            if (!csrfToken) {
                alert("Security token missing. Please refresh the page.");
                return;
            }

            const submitButton = registrationForm.querySelector(
                'button[type="submit"]'
            );

            if (submitButton) {
                submitButton.disabled = true;
            }

            try {

                const response = await fetch("/accounts/register/", {

                    method: "POST",

                    headers: {
                        "Content-Type": "application/json",
                        "X-CSRFToken": csrfToken
                    },

                    body: JSON.stringify({
                        name: name,
                        email: email,
                        phone: phone,
                        password: password,
                        role: role
                    })

                });

                const result = await response.json();

                if (!response.ok || !result.success) {
                    alert(result.message || "Registration failed. Please try again.");
                    return;
                }

                successMessage.textContent = result.message;

                if (role === "customer") {
                    registeredRole.textContent =
                        "Your Customer journey starts now!";
                } else {
                    registeredRole.textContent =
                        "Welcome! Let's set up your Seller journey.";
                }

                continueButton.href = result.redirect_url;

                joinPopup.classList.remove("show-popup");
                successPopup.classList.add("show-popup");

                registrationForm.reset();

            } catch (error) {

                console.error("Registration error:", error);

                alert("Unable to connect to the server. Please try again.");

            } finally {

                if (submitButton) {
                    submitButton.disabled = false;
                }

            }

        });

    }

});
