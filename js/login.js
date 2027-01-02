
/* =====================================================
   STARTUPSAKHI - COMMON ACCOUNT LOGIN SCRIPT
===================================================== */

document.addEventListener("DOMContentLoaded", () => {

    const loginForm = document.getElementById("loginForm");

    const roleInput = document.getElementById("role");
    const emailInput = document.getElementById("email");
    const passwordInput = document.getElementById("password");

    const roleError = document.getElementById("roleError");
    const emailError = document.getElementById("emailError");
    const passwordError = document.getElementById("passwordError");

    const formMessage = document.getElementById("formMessage");

    const togglePassword = document.getElementById("togglePassword");
    const menuToggle = document.getElementById("menuToggle");
    const mainNav = document.getElementById("siteNav");


    // 1. MOBILE NAVIGATION

    if (menuToggle && mainNav) {
        menuToggle.addEventListener("click", () => {
            mainNav.classList.toggle("active");
        });
    }


    // 2. SHOW / HIDE PASSWORD

    if (togglePassword && passwordInput) {

        togglePassword.addEventListener("click", () => {

            const isPassword = passwordInput.type === "password";

            passwordInput.type = isPassword ? "text" : "password";

            togglePassword.innerHTML = isPassword
                ? '<i class="far fa-eye-slash"></i>'
                : '<i class="far fa-eye"></i>';

            togglePassword.setAttribute(
                "aria-label",
                isPassword ? "Hide password" : "Show password"
            );

        });

    }


    // 3. CLEAR ERRORS

    function clearErrors() {

        if (roleError) roleError.textContent = "";
        if (emailError) emailError.textContent = "";
        if (passwordError) passwordError.textContent = "";

        formMessage.textContent = "";

    }


    // 4. EMAIL VALIDATION

    function validateEmail(email) {

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        return emailPattern.test(email);

    }


    // 5. LOGIN FORM SUBMISSION

    if (loginForm) {

        loginForm.addEventListener("submit", async (event) => {

            event.preventDefault();

            clearErrors();

            const role = roleInput.value;
            const email = emailInput.value.trim();
            const password = passwordInput.value;

            const rememberMe =
                document.getElementById("rememberMe").checked;

            let isValid = true;


            // ACCOUNT TYPE VALIDATION

            if (!role) {

                roleError.textContent =
                    "Please select your account type.";

                isValid = false;

            }


            // EMAIL VALIDATION

            if (email === "") {

                emailError.textContent =
                    "Please enter your email address.";

                isValid = false;

            } else if (!validateEmail(email)) {

                emailError.textContent =
                    "Please enter a valid email address.";

                isValid = false;

            }


            // PASSWORD VALIDATION

            if (password.trim() === "") {

                passwordError.textContent =
                    "Please enter your password.";

                isValid = false;

            }


            if (!isValid) {
                return;
            }


            // CSRF TOKEN

            const csrfToken = loginForm.querySelector(
                '[name="csrfmiddlewaretoken"]'
            )?.value;

            if (!csrfToken) {

                formMessage.textContent =
                    "Security token missing. Please refresh the page.";

                formMessage.style.color = "#c0392b";

                return;

            }


            // DISABLE BUTTON

            const loginButton = loginForm.querySelector(
                'button[type="submit"]'
            );

            loginButton.disabled = true;

            formMessage.textContent = "Signing you in...";

            formMessage.style.color = "#A94F78";


            try {

                const response = await fetch("/accounts/login/", {

                    method: "POST",

                    credentials: "same-origin",

                    headers: {
                        "Content-Type": "application/json",
                        "X-CSRFToken": csrfToken
                    },

                    body: JSON.stringify({

                        role: role,
                        email: email,
                        password: password,
                        remember_me: rememberMe

                    })

                });


                const result = await response.json();


                // LOGIN FAILED

                if (!response.ok || !result.success) {

                    formMessage.textContent =
                        result.message ||
                        "Login failed. Please try again.";

                    formMessage.style.color = "#c0392b";

                    return;

                }


                // LOGIN SUCCESSFUL

                formMessage.textContent = result.message;

                formMessage.style.color = "#A94F78";

                window.location.href = result.redirect_url;


            } catch (error) {

                console.error("Login error:", error);

                formMessage.textContent =
                    "Unable to connect to the server. Please try again.";

                formMessage.style.color = "#c0392b";


            } finally {

                loginButton.disabled = false;

            }

        });

    }


    // 6. FORGOT PASSWORD

    const forgotPassword =
        document.getElementById("forgotPassword");

    if (forgotPassword) {

        forgotPassword.addEventListener("click", (event) => {

            event.preventDefault();

            alert(
                "Password reset functionality will be available soon."
            );

        });

    }

});
