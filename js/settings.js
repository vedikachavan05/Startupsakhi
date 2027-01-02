
/* =========================================================
   STARTUPSAKHI — SELLER SETTINGS
   Django Backend Connected
========================================================= */

document.addEventListener("DOMContentLoaded", function () {

    const API_URL = "/store/seller/settings/";

    /* =========================================
       1. HELPERS
    ========================================= */

    function getCSRFToken() {
        const cookie = document.cookie
            .split("; ")
            .find(row => row.startsWith("csrftoken="));

        return cookie ? decodeURIComponent(cookie.split("=")[1]) : "";
    }

    function showMessage(message) {
        alert(message);
    }

    async function apiRequest(url, method = "GET", data = null) {

        const options = {
            method: method,
            credentials: "same-origin",
            headers: {
                "X-CSRFToken": getCSRFToken()
            }
        };

        if (data !== null) {
            options.headers["Content-Type"] = "application/json";
            options.body = JSON.stringify(data);
        }

        try {
            const response = await fetch(url, options);

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Something went wrong.");
            }

            return result;

        } catch (error) {
            console.error("Settings API error:", error);
            showMessage(error.message || "Unable to connect to server.");
            return null;
        }
    }

    async function saveSection(section, values) {

        const result = await apiRequest(
            API_URL + "save/",
            "POST",
            {
                section: section,
                ...values
            }
        );

        if (result) {
            showMessage(result.message || "Settings saved successfully!");
        }

        return result;
    }


    /* =========================================
       2. THEME MANAGEMENT
    ========================================= */

    const themeRadios = document.querySelectorAll(
        'input[name="theme"]'
    );

    const themeOptions = document.querySelectorAll(
        "[data-theme-option]"
    );

    const systemPreference = window.matchMedia(
        "(prefers-color-scheme: dark)"
    );

    let currentTheme = "light";

    function applyTheme(theme) {

        currentTheme = theme;

        let activeTheme = theme;

        if (theme === "system") {
            activeTheme = systemPreference.matches ? "dark" : "light";
        }

        document.documentElement.setAttribute(
            "data-theme",
            activeTheme
        );

        document.documentElement.setAttribute(
            "data-theme-preference",
            theme
        );

        themeRadios.forEach(radio => {
            radio.checked = radio.value === theme;
        });

        themeOptions.forEach(option => {
            option.classList.toggle(
                "active",
                option.dataset.themeOption === theme
            );
        });
    }

    themeRadios.forEach(radio => {

        radio.addEventListener("change", async function () {

            if (!this.checked) return;

            const previousTheme = currentTheme;
            applyTheme(this.value);

            const result = await saveSection("theme", {
                theme: this.value
            });

            if (!result) {
                applyTheme(previousTheme);
            }

        });

    });

    function handleSystemThemeChange() {
        if (currentTheme === "system") {
            applyTheme("system");
        }
    }

    if (systemPreference.addEventListener) {
        systemPreference.addEventListener(
            "change",
            handleSystemThemeChange
        );
    } else {
        systemPreference.addListener(handleSystemThemeChange);
    }


    /* =========================================
       3. ACCOUNT SETTINGS
    ========================================= */

    const accountForm = document.getElementById(
        "accountSettingsForm"
    );

    if (accountForm) {

        accountForm.addEventListener("submit", async function (event) {

            event.preventDefault();

            const data = {
                first_name: document.getElementById("sellerFirstName").value.trim(),
                last_name: document.getElementById("sellerLastName").value.trim(),
                email: document.getElementById("sellerEmail").value.trim(),
                phone: document.getElementById("sellerPhone").value.trim()
            };

            if (!data.first_name || !data.email || !data.phone) {
                showMessage("Please fill in all required account fields.");
                return;
            }

            await saveSection("account", data);

        });

    }


    /* =========================================
       4. PASSWORD AND SECURITY
    ========================================= */

    const passwordForm = document.getElementById(
        "passwordSettingsForm"
    );

    if (passwordForm) {

        passwordForm.addEventListener("submit", function (event) {

            event.preventDefault();

            showMessage(
                "Password changes will be connected separately using Django authentication."
            );

        });

    }


    /* =========================================
       5. NOTIFICATION PREFERENCES
    ========================================= */

    const notificationForm = document.getElementById(
        "notificationSettingsForm"
    );

    if (notificationForm) {

        notificationForm.addEventListener("submit", async function (event) {

            event.preventDefault();

            const data = {
                newOrderNotification: document.getElementById("newOrderNotification").checked,
                paymentNotification: document.getElementById("paymentNotification").checked,
                productNotification: document.getElementById("productNotification").checked,
                promotionNotification: document.getElementById("promotionNotification").checked
            };

            await saveSection("notifications", data);

        });

    }


    /* =========================================
       6. PRIVACY SETTINGS
    ========================================= */

    const privacyForm = document.getElementById(
        "privacySettingsForm"
    );

    if (privacyForm) {

        privacyForm.addEventListener("submit", async function (event) {

            event.preventDefault();

            const data = {
                publicStoreVisibility: document.getElementById("publicStoreVisibility").checked,
                showContactInformation: document.getElementById("showContactInformation").checked
            };

            await saveSection("privacy", data);

        });

    }


    /* =========================================
       7. STORE PREFERENCES
    ========================================= */

    const storeForm = document.getElementById(
        "storePreferencesForm"
    );

    if (storeForm) {

        storeForm.addEventListener("submit", async function (event) {

            event.preventDefault();

            const data = {
                storeAvailability: document.getElementById("storeAvailability").checked,
                storeNotice: document.getElementById("storeNotice").value.trim()
            };

            await saveSection("store", data);

        });

    }


    /* =========================================
       8. LOAD ALL SETTINGS FROM DATABASE
    ========================================= */

    async function loadSettings() {

        const result = await apiRequest(
            API_URL + "get/",
            "GET"
        );

        if (!result) return;

        // Public seller information
        const account = result.account || {};

        document.getElementById("sellerFirstName").value =
            account.first_name || "";

        document.getElementById("sellerLastName").value =
            account.last_name || "";

        document.getElementById("sellerEmail").value =
            account.email || "";

        document.getElementById("sellerPhone").value =
            account.phone || "";

        // Appearance
        applyTheme(result.theme || "light");

        // Notifications
        const notifications = result.notifications || {};

        Object.keys(notifications).forEach(id => {
            const field = document.getElementById(id);

            if (field) {
                field.checked = notifications[id];
            }
        });

        // Privacy
        const privacy = result.privacy || {};

        Object.keys(privacy).forEach(id => {
            const field = document.getElementById(id);

            if (field) {
                field.checked = privacy[id];
            }
        });

        // Store preferences
        const store = result.store || {};

        document.getElementById("storeAvailability").checked =
            store.storeAvailability !== false;

        document.getElementById("storeNotice").value =
            store.storeNotice || "";

    }


    /* =========================================
       9. SETTINGS MENU ACTIVE STATE
    ========================================= */

    const settingsMenuLinks = document.querySelectorAll(
        ".settings-menu-item"
    );

    settingsMenuLinks.forEach(link => {

        link.addEventListener("click", function () {

            settingsMenuLinks.forEach(item => {
                item.classList.remove("active");
            });

            this.classList.add("active");

        });

    });


    /* =========================================
       10. INITIALISE
    ========================================= */

    loadSettings();

    console.log(
        "StartupSakhi Seller Settings — Django Connected"
    );

});
