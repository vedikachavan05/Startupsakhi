
/* =========================================================
   StartupSakhi — Seller Account JavaScript
   File: js/seller_account.js

   Handles:
   1. Password visibility toggle
   2. Full name validation
   3. Email validation
   4. Indian phone number validation
   5. Password validation
   6. Confirm password validation
   7. Terms and conditions validation
   8. Saving account details
   9. Moving to the Business Information page
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {

  // -------------------------------------------------------
  // 1. GET FORM ELEMENTS
  // -------------------------------------------------------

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


  // -------------------------------------------------------
  // 2. SHOW / HIDE PASSWORD
  // -------------------------------------------------------

  const passwordButtons = document.querySelectorAll(".toggle-password");

  passwordButtons.forEach((button) => {

    button.addEventListener("click", () => {

      const targetId = button.dataset.target;
      const targetInput = document.getElementById(targetId);

      if (!targetInput) return;

      const isPassword = targetInput.type === "password";

      targetInput.type = isPassword ? "text" : "password";

      button.textContent = isPassword ? "◎" : "◉";

      button.setAttribute(
        "aria-label",
        isPassword ? "Hide password" : "Show password"
      );

    });

  });


  // -------------------------------------------------------
  // 3. ERROR MESSAGE HELPER
  // -------------------------------------------------------

  function showError(input, errorElement, message) {

    errorElement.textContent = message;

    input.classList.toggle("input-error", Boolean(message));

  }


  // -------------------------------------------------------
  // 4. CLEAR ERROR MESSAGES
  // -------------------------------------------------------

  function clearErrors() {

    showError(fullName, nameError, "");
    showError(email, emailError, "");
    showError(phone, phoneError, "");
    showError(password, passwordError, "");
    showError(confirmPassword, confirmError, "");

    termsError.textContent = "";
    formMessage.textContent = "";

  }


  // -------------------------------------------------------
  // 5. VALIDATE FULL NAME
  // -------------------------------------------------------

  function validateName() {

    const name = fullName.value.trim();

    if (name === "") {
      showError(fullName, nameError, "Please enter your full name.");
      return false;
    }

    if (name.length < 2) {
      showError(fullName, nameError, "Name must contain at least 2 characters.");
      return false;
    }

    showError(fullName, nameError, "");
    return true;

  }


  // -------------------------------------------------------
  // 6. VALIDATE EMAIL
  // -------------------------------------------------------

  function validateEmail() {

    const emailValue = email.value.trim();

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (emailValue === "") {
      showError(email, emailError, "Please enter your email address.");
      return false;
    }

    if (!emailPattern.test(emailValue)) {
      showError(email, emailError, "Please enter a valid email address.");
      return false;
    }

    showError(email, emailError, "");
    return true;

  }


  // -------------------------------------------------------
  // 7. VALIDATE INDIAN PHONE NUMBER
  // -------------------------------------------------------

  function validatePhone() {

    const phoneValue = phone.value.replace(/\D/g, "");

    phone.value = phoneValue;

    const phonePattern = /^[6-9]\d{9}$/;

    if (phoneValue === "") {
      showError(phone, phoneError, "Please enter your phone number.");
      return false;
    }

    if (!phonePattern.test(phoneValue)) {
      showError(phone, phoneError, "Enter a valid 10-digit Indian mobile number.");
      return false;
    }

    showError(phone, phoneError, "");
    return true;

  }


  // -------------------------------------------------------
  // 8. VALIDATE PASSWORD
  // -------------------------------------------------------

  function validatePassword() {

    const passwordValue = password.value;

    if (passwordValue === "") {
      showError(password, passwordError, "Please create a password.");
      return false;
    }

    if (passwordValue.length < 8) {
      showError(password, passwordError, "Password must contain at least 8 characters.");
      return false;
    }

    if (!/\d/.test(passwordValue)) {
      showError(password, passwordError, "Password must contain at least one number.");
      return false;
    }

    showError(password, passwordError, "");
    return true;

  }


  // -------------------------------------------------------
  // 9. VALIDATE CONFIRM PASSWORD
  // -------------------------------------------------------

  function validateConfirmPassword() {

    const confirmValue = confirmPassword.value;

    if (confirmValue === "") {
      showError(confirmPassword, confirmError, "Please re-enter your password.");
      return false;
    }

    if (confirmValue !== password.value) {
      showError(confirmPassword, confirmError, "Passwords do not match.");
      return false;
    }

    showError(confirmPassword, confirmError, "");
    return true;

  }


  // -------------------------------------------------------
  // 10. VALIDATE TERMS AND CONDITIONS
  // -------------------------------------------------------

  function validateTerms() {

    if (!terms.checked) {
      termsError.textContent = "Please accept the Terms and Conditions.";
      return false;
    }

    termsError.textContent = "";
    return true;

  }


  // -------------------------------------------------------
  // 11. PHONE INPUT — ALLOW ONLY 10 DIGITS
  // -------------------------------------------------------

  phone.addEventListener("input", () => {

    phone.value = phone.value.replace(/\D/g, "").slice(0, 10);

    if (phone.value.length === 10) {
      validatePhone();
    } else {
      showError(phone, phoneError, "");
    }

  });


  // -------------------------------------------------------
  // 12. LIVE PASSWORD MATCH CHECK
  // -------------------------------------------------------

  confirmPassword.addEventListener("input", () => {

    if (confirmPassword.value !== "") {
      validateConfirmPassword();
    } else {
      showError(confirmPassword, confirmError, "");
    }

  });


  // -------------------------------------------------------
  // 13. CLEAR FIELD ERRORS WHILE TYPING
  // -------------------------------------------------------

  fullName.addEventListener("input", () => {
    if (fullName.value.trim() !== "") {
      showError(fullName, nameError, "");
    }
  });

  email.addEventListener("input", () => {
    if (email.value.trim() !== "") {
      showError(email, emailError, "");
    }
  });

  password.addEventListener("input", () => {

    if (password.value !== "") {
      validatePassword();
    }

    if (confirmPassword.value !== "") {
      validateConfirmPassword();
    }

  });


  // -------------------------------------------------------
  // 14. FORM SUBMISSION
  // -------------------------------------------------------

  accountForm.addEventListener("submit", (event) => {

    event.preventDefault();

    clearErrors();

    // Validate every field
    const isNameValid = validateName();
    const isEmailValid = validateEmail();
    const isPhoneValid = validatePhone();
    const isPasswordValid = validatePassword();
    const isConfirmValid = validateConfirmPassword();
    const areTermsAccepted = validateTerms();

    // Stop if any validation fails
    if (
      !isNameValid ||
      !isEmailValid ||
      !isPhoneValid ||
      !isPasswordValid ||
      !isConfirmValid ||
      !areTermsAccepted
    ) {

      formMessage.textContent = "Please correct the highlighted fields.";
      formMessage.classList.add("error-message");

      return;

    }


    // -----------------------------------------------------
    // 15. SAVE ACCOUNT DETAILS
    // -----------------------------------------------------

    const accountDetails = {

      fullName: fullName.value.trim(),
      email: email.value.trim(),
      phone: phone.value.trim()

    };

    try {

      // Save non-sensitive account details only.
      // Never store passwords in localStorage.

      localStorage.setItem(
        "sellerAccountDetails",
        JSON.stringify(accountDetails)
      );

    } catch (error) {

      formMessage.textContent = "Unable to save your details. Please try again.";
      formMessage.classList.add("error-message");

      return;

    }


    // -----------------------------------------------------
    // 16. SUCCESS MESSAGE AND NEXT PAGE
    // -----------------------------------------------------

    formMessage.textContent = "Account details saved successfully!";
    formMessage.classList.remove("error-message");
    formMessage.classList.add("success-message");

    // Move to Business Information page
    setTimeout(() => {

      window.location.href = "business_info.html";

    }, 700);

  });

});
