
// =============================================
// STARTUPSAKHI — CUSTOMER ACCOUNT
// DJANGO BACKEND INTEGRATION
// =============================================

document.addEventListener("DOMContentLoaded", function () {

    const API_URL = "/store/customer/account/";

    const accountForm = document.getElementById("accountForm");
    const saveButton = document.getElementById("saveAccount");
    const cancelButton = document.querySelector(".account-cancel-btn");
    const accountMessage = document.getElementById("accountMessage");

    if (!accountForm || !saveButton) return;

    const passwordFields = [
        "currentPassword",
        "newPassword",
        "confirmNewPassword"
    ];

    let savedAccountData = null;

    // =============================================
    // CSRF TOKEN
    // =============================================

    function getCSRFToken() {
        const cookie = document.cookie
            .split("; ")
            .find(row => row.startsWith("csrftoken="));

        return cookie ? decodeURIComponent(cookie.split("=")[1]) : "";
    }

    // =============================================
    // API REQUEST
    // =============================================

    async function apiRequest(url, method = "GET", body = null) {

        const options = {
            method: method,
            credentials: "same-origin",
            headers: {}
        };

        if (method === "POST") {
            options.headers["Content-Type"] = "application/json";
            options.headers["X-CSRFToken"] = getCSRFToken();
            options.body = JSON.stringify(body);
        }

        const response = await fetch(url, options);
        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Something went wrong.");
        }

        return data;
    }

    // =============================================
    // MESSAGE FUNCTIONS
    // =============================================

    function showMessage(message, type) {
        accountMessage.textContent = message;
        accountMessage.classList.remove("success", "error");
        accountMessage.classList.add(type);
    }

    function clearMessage() {
        accountMessage.textContent = "";
        accountMessage.classList.remove("success", "error");
    }

    // =============================================
    // LOAD CUSTOMER ACCOUNT
    // =============================================

    async function loadAccountDetails() {

        try {

            const data = await apiRequest(API_URL + "get/");
            const account = data.account;

            savedAccountData = { ...account };

            document.getElementById("accountName").value =
                account.name || "";

            document.getElementById("accountEmail").value =
                account.email || "";

            document.getElementById("accountPhone").value =
                account.phone || "";

            document.getElementById("accountGender").value =
                account.gender || "";

            document.getElementById("accountDob").value =
                account.date_of_birth || "";

            // Address is stored in one database field.
            // Split it into house/flat and street/area for the form.

            const addressParts = (account.address || "").split(", ");

            document.getElementById("accountAddress").value =
                addressParts[0] || "";

            document.getElementById("accountStreet").value =
                addressParts.slice(1).join(", ");

            document.getElementById("accountCity").value =
                account.city || "";

            document.getElementById("accountState").value =
                account.state || "";

            document.getElementById("accountPincode").value =
                account.pincode || "";

        } catch (error) {

            showMessage(error.message, "error");
            console.error("Account loading error:", error);

        }
    }

    loadAccountDetails();

    // =============================================
    // PASSWORD SHOW / HIDE
    // =============================================

    document.querySelectorAll(".account-eye").forEach(button => {

        button.addEventListener("click", function () {

            const input = document.getElementById(button.dataset.target);
            const icon = button.querySelector("i");

            if (!input || !icon) return;

            if (input.type === "password") {
                input.type = "text";
                icon.classList.replace("fa-eye", "fa-eye-slash");
                button.setAttribute("aria-label", "Hide password");
            } else {
                input.type = "password";
                icon.classList.replace("fa-eye-slash", "fa-eye");
                button.setAttribute("aria-label", "Show password");
            }

        });

    });

    // =============================================
    // SAVE CUSTOMER ACCOUNT
    // =============================================

    accountForm.addEventListener("submit", async function (event) {

        event.preventDefault();
        clearMessage();

        const name = document.getElementById("accountName").value.trim();
        const email = document.getElementById("accountEmail").value.trim();
        const phone = document.getElementById("accountPhone").value.trim();
        const pincode = document.getElementById("accountPincode").value.trim();

        if (name.length < 2) {
            showMessage("Please enter your full name.", "error");
            return;
        }

        if (!document.getElementById("accountEmail").checkValidity()) {
            showMessage("Please enter a valid email address.", "error");
            return;
        }

        if (!/^[6-9][0-9]{9}$/.test(phone)) {
            showMessage("Please enter a valid 10-digit mobile number.", "error");
            return;
        }

        if (pincode && !/^[0-9]{6}$/.test(pincode)) {
            showMessage("Please enter a valid 6-digit PIN code.", "error");
            return;
        }

        const currentPassword =
            document.getElementById("currentPassword").value;

        const newPassword =
            document.getElementById("newPassword").value;

        const confirmPassword =
            document.getElementById("confirmNewPassword").value;

        if (currentPassword || newPassword || confirmPassword) {

            if (!currentPassword || !newPassword || !confirmPassword) {
                showMessage("Please complete all three password fields.", "error");
                return;
            }

            if (newPassword.length < 8) {
                showMessage("Password must contain at least 8 characters.", "error");
                return;
            }

            if (newPassword !== confirmPassword) {
                showMessage("New passwords do not match.", "error");
                return;
            }
        }

        const address = document.getElementById("accountAddress").value.trim();
        const street = document.getElementById("accountStreet").value.trim();
        const city = document.getElementById("accountCity").value.trim();
        const state = document.getElementById("accountState").value.trim();

        if ((address || street || city || state || pincode) &&
            (!address || !street || !city || !state || !pincode)) {

            showMessage("Please complete all address fields.", "error");
            return;
        }

        const payload = {

            name: name,
            email: email,
            phone: phone,

            gender: document.getElementById("accountGender").value,
            date_of_birth: document.getElementById("accountDob").value,

            address: address,
            street: street,
            city: city,
            state: state,
            pincode: pincode,

            current_password: currentPassword,
            new_password: newPassword,
            confirm_password: confirmPassword

        };

        try {

            saveButton.disabled = true;
            saveButton.textContent = "Saving...";

            const data = await apiRequest(
                API_URL + "save/",
                "POST",
                payload
            );

            passwordFields.forEach(id => {
                document.getElementById(id).value = "";
            });

            showMessage(
                data.message || "Account updated successfully!",
                "success"
            );

            await loadAccountDetails();

        } catch (error) {

            showMessage(error.message, "error");
            console.error("Account save error:", error);

        } finally {

            saveButton.disabled = false;
            saveButton.textContent = "Save Changes";

        }

    });

    // =============================================
    // CANCEL / RESET
    // =============================================

    if (cancelButton) {

        cancelButton.addEventListener("click", function (event) {

            event.preventDefault();

            if (savedAccountData) {
                loadAccountDetails();
            }

            passwordFields.forEach(id => {
                document.getElementById(id).value = "";
            });

            clearMessage();

        });

    }

});
