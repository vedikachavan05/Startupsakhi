
document.addEventListener("DOMContentLoaded", function () {

    const registerForm = document.getElementById("registerForm");
    const registerMessage = document.getElementById("registerMessage");

    if (!registerForm) return;

    // PASSWORD VISIBILITY
    document.querySelectorAll(".toggle-password").forEach(button => {

        button.addEventListener("click", function () {

            const targetId = button.dataset.target;
            const input = document.getElementById(targetId);
            const icon = button.querySelector("i");

            if (!input || !icon) return;

            const show = input.type === "password";

            input.type = show ? "text" : "password";

            icon.classList.toggle("fa-eye", !show);
            icon.classList.toggle("fa-eye-slash", show);

            button.setAttribute(
                "aria-label",
                show ? "Hide password" : "Show password"
            );
        });
    });

    // MESSAGE FUNCTION
    function showMessage(message, type) {

        registerMessage.textContent = message;
        registerMessage.classList.remove("success", "error");
        registerMessage.classList.add(type);

    }

    // REGISTRATION SUBMISSION
    registerForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const name = document.getElementById("fullName").value.trim();
        const email = document.getElementById("email").value.trim();
        const phone = document.getElementById("phone").value.trim();
        const password = document.getElementById("password").value;
        const confirmPassword = document.getElementById("confirmPassword").value;
        const role = document.getElementById("role").value;
        const terms = document.getElementById("terms");

        registerMessage.textContent = "";

        if (!role) {
            showMessage("Please select your account type.", "error");
            return;
        }

        if (password.length < 8) {
            showMessage("Password must contain at least 8 characters.", "error");
            return;
        }

        if (password !== confirmPassword) {
            showMessage("Passwords do not match!", "error");
            return;
        }

        if (!/^[6-9][0-9]{9}$/.test(phone)) {
            showMessage("Please enter a valid 10-digit mobile number.", "error");
            return;
        }

        if (!terms.checked) {
            showMessage("Please accept the Terms and Conditions.", "error");
            return;
        }

        const csrfToken = registerForm.querySelector(
            '[name="csrfmiddlewaretoken"]'
        )?.value;

        if (!csrfToken) {
            showMessage("Security token missing. Please refresh the page.", "error");
            return;
        }

        const submitButton = registerForm.querySelector(
            'button[type="submit"]'
        );

        submitButton.disabled = true;

        showMessage("Creating your account...", "success");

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

                showMessage(
                    result.message || "Registration failed. Please try again.",
                    "error"
                );

                return;
            }

            showMessage(
                "Account created successfully! Redirecting...",
                "success"
            );

            window.location.href = result.redirect_url;

        } catch (error) {

            console.error("Registration error:", error);

            showMessage(
                "Unable to connect to the server. Please try again.",
                "error"
            );

        } finally {

            submitButton.disabled = false;

        }

    });

});
