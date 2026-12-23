
document.addEventListener("DOMContentLoaded", function () {

    // Registration form
    const registerForm = document.getElementById("registerForm");
    const registerMessage = document.getElementById("registerMessage");

    // =====================================
    // 1. PASSWORD EYE ICON FUNCTIONALITY
    // =====================================

    const toggleButtons = document.querySelectorAll(".toggle-password");

    toggleButtons.forEach(function (button) {

        button.addEventListener("click", function () {

            const targetId = button.getAttribute("data-target");
            const passwordInput = document.getElementById(targetId);
            const eyeIcon = button.querySelector("i");

            if (!passwordInput || !eyeIcon) return;

            if (passwordInput.type === "password") {

                passwordInput.type = "text";
                eyeIcon.classList.remove("fa-eye");
                eyeIcon.classList.add("fa-eye-slash");
                button.setAttribute("aria-label", "Hide password");

            } else {

                passwordInput.type = "password";
                eyeIcon.classList.remove("fa-eye-slash");
                eyeIcon.classList.add("fa-eye");
                button.setAttribute("aria-label", "Show password");

            }

        });

    });


    // =====================================
    // 2. CUSTOMER REGISTRATION
    // =====================================

    if (!registerForm) {
        console.error("Registration form not found!");
        return;
    }

    registerForm.addEventListener("submit", function (event) {

        // Stop automatic page refresh
        event.preventDefault();

        // Get form values
        const fullName = document.getElementById("fullName").value.trim();
        const email = document.getElementById("email").value.trim();
        const phone = document.getElementById("phone").value.trim();
        const password = document.getElementById("password").value;
        const confirmPassword = document.getElementById("confirmPassword").value;
        const terms = document.getElementById("terms");

        // Clear previous message
        registerMessage.textContent = "";
        registerMessage.classList.remove("success", "error");

        // Password length
        if (password.length < 8) {
            showMessage("Password must contain at least 8 characters.", "error");
            return;
        }

        // Password matching
        if (password !== confirmPassword) {
            showMessage("Passwords do not match!", "error");
            return;
        }

        // Phone validation
        const phonePattern = /^[6-9][0-9]{9}$/;

        if (!phonePattern.test(phone)) {
            showMessage("Please enter a valid 10-digit mobile number.", "error");
            return;
        }

        // Terms validation
        if (!terms.checked) {
            showMessage("Please accept the Terms and Conditions.", "error");
            return;
        }

        // Save customer profile
        const customerProfile = {
            fullName: fullName,
            email: email,
            phone: phone,
            accountType: "customer",
            registeredAt: new Date().toISOString()
        };

        localStorage.setItem(
            "customerProfile",
            JSON.stringify(customerProfile)
        );

        // Save login status
        localStorage.setItem("customerLoggedIn", "true");

        // Show success message
        showMessage(
            "Registration successful! Welcome to StartupSakhi.",
            "success"
        );

        // Redirect to homepage
        setTimeout(function () {
            window.location.href = "index.html";
        }, 1000);

    });


    // =====================================
    // 3. MESSAGE FUNCTION
    // =====================================

    function showMessage(message, type) {

        registerMessage.textContent = message;
        registerMessage.classList.remove("success", "error");
        registerMessage.classList.add(type);

    }

});
