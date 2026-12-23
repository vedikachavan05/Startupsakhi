
/* =====================================================
   STARTUPSAKHI — CUSTOMER LOGIN SCRIPT
   ===================================================== */

document.addEventListener("DOMContentLoaded", () => {

  const loginForm = document.getElementById("loginForm");

  const emailInput = document.getElementById("email");
  const passwordInput = document.getElementById("password");

  const emailError = document.getElementById("emailError");
  const passwordError = document.getElementById("passwordError");

  const formMessage = document.getElementById("formMessage");

  const togglePassword = document.getElementById("togglePassword");
  const menuToggle = document.getElementById("menuToggle");
  const mainNav = document.getElementById("mainNav");


  // 1. MOBILE NAVIGATION

  if (menuToggle && mainNav) {
    menuToggle.addEventListener("click", () => {
      mainNav.classList.toggle("active");
    });
  }


  // 2. SHOW / HIDE PASSWORD

  if (togglePassword) {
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
    emailError.textContent = "";
    passwordError.textContent = "";
    formMessage.textContent = "";
  }


  // 4. EMAIL VALIDATION

  function validateEmail(email) {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailPattern.test(email);
  }


  // 5. FORM SUBMISSION

  loginForm.addEventListener("submit", (event) => {

    event.preventDefault();

    clearErrors();

    const email = emailInput.value.trim();
    const password = passwordInput.value;

    let isValid = true;


    // Email validation

    if (email === "") {
      emailError.textContent = "Please enter your email address.";
      isValid = false;
    } else if (!validateEmail(email)) {
      emailError.textContent = "Please enter a valid email address.";
      isValid = false;
    }


    // Password validation

    if (password.trim() === "") {
      passwordError.textContent = "Please enter your password.";
      isValid = false;
    }


    // Stop if invalid

    if (!isValid) {
      return;
    }


    // Frontend demonstration only

    formMessage.textContent =
      "Your details are valid! Backend login integration is pending.";

    formMessage.style.color = "#A94F78";

  });


  // 6. FORGOT PASSWORD

  const forgotPassword = document.getElementById("forgotPassword");

  if (forgotPassword) {
    forgotPassword.addEventListener("click", (event) => {
      event.preventDefault();

      alert(
        "Password reset functionality will be available after backend integration."
      );
    });
  }

});
const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");

if (menuToggle && mainNav) {
  menuToggle.addEventListener("click", () => {
    mainNav.classList.toggle("open");
  });
}