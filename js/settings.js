
/* =========================================================
   STARTUPSAKHI — SELLER SETTINGS JAVASCRIPT
========================================================= */

document.addEventListener("DOMContentLoaded", function () {

    /* =========================================
       1. STORAGE HELPERS
    ========================================= */

    const SETTINGS_KEY = "startupsakhi_seller_settings";
    const THEME_KEY = "startupsakhi_seller_theme";

    function getSettings() {
        try {
            return JSON.parse(localStorage.getItem(SETTINGS_KEY)) || {};
        } catch (error) {
            console.error("Unable to read settings:", error);
            return {};
        }
    }

    function saveSettings(settings) {
        try {
            localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
            return true;
        } catch (error) {
            console.error("Unable to save settings:", error);
            alert("Unable to save your settings in this browser.");
            return false;
        }
    }

    function updateSettings(section, values) {
        const settings = getSettings();

        settings[section] = {
            ...(settings[section] || {}),
            ...values
        };

        return saveSettings(settings);
    }

    function showMessage(message) {
        alert(message);
    }


    /* =========================================
       2. THEME MANAGEMENT
       Light / Dark / System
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

    function getSavedTheme() {
        return localStorage.getItem(THEME_KEY) || "light";
    }

    function applyTheme(theme) {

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
    }

    function updateThemeSelection(theme) {

        themeRadios.forEach(function (radio) {
            radio.checked = radio.value === theme;
        });

        themeOptions.forEach(function (option) {
            const isActive =
                option.dataset.themeOption === theme;

            option.classList.toggle("active", isActive);
        });
    }

    function setTheme(theme) {

        if (!["light", "dark", "system"].includes(theme)) {
            theme = "light";
        }

        try {
            localStorage.setItem(THEME_KEY, theme);
        } catch (error) {
            console.error("Unable to save theme preference:", error);
        }

        applyTheme(theme);
        updateThemeSelection(theme);
    }

    // Apply saved theme immediately after page loads.

    const savedTheme = getSavedTheme();

    applyTheme(savedTheme);
    updateThemeSelection(savedTheme);

    // Change theme when a radio option is selected.

    themeRadios.forEach(function (radio) {

        radio.addEventListener("change", function () {

            if (this.checked) {
                setTheme(this.value);
            }

        });

    });

    // System Default follows changes to device appearance.

    function handleSystemThemeChange() {

        if (getSavedTheme() === "system") {
            applyTheme("system");
        }

    }

    if (systemPreference.addEventListener) {
        systemPreference.addEventListener(
            "change",
            handleSystemThemeChange
        );
    } else {
        // Compatibility with older browsers.
        systemPreference.addListener(handleSystemThemeChange);
    }


    /* =========================================
       3. ACCOUNT SETTINGS
    ========================================= */

    const accountForm = document.getElementById(
        "accountSettingsForm"
    );

    const accountFields = [
        "sellerFirstName",
        "sellerLastName",
        "sellerEmail",
        "sellerPhone"
    ];

    function loadAccountSettings() {

        const settings = getSettings();
        const account = settings.account || {};

        accountFields.forEach(function (id) {

            const field = document.getElementById(id);

            if (field && account[id] !== undefined) {
                field.value = account[id];
            }

        });

    }

    if (accountForm) {

        accountForm.addEventListener("submit", function (event) {

            event.preventDefault();

            const accountData = {};

            accountFields.forEach(function (id) {

                const field = document.getElementById(id);

                if (field) {
                    accountData[id] = field.value.trim();
                }

            });

            if (updateSettings("account", accountData)) {
                showMessage("Account preferences saved successfully!");
            }

        });

    }

    loadAccountSettings();


    /* =========================================
       4. PASSWORD AND SECURITY
    ========================================= */

    const passwordForm = document.getElementById(
        "passwordSettingsForm"
    );

    if (passwordForm) {

        passwordForm.addEventListener("submit", function (event) {

            event.preventDefault();

            const currentPassword = document.getElementById(
                "currentPassword"
            ).value;

            const newPassword = document.getElementById(
                "newPassword"
            ).value;

            const confirmPassword = document.getElementById(
                "confirmPassword"
            ).value;

            if (!currentPassword || !newPassword || !confirmPassword) {
                showMessage("Please fill in all password fields.");
                return;
            }

            if (newPassword.length < 8) {
                showMessage(
                    "Your new password must contain at least 8 characters."
                );
                return;
            }

            if (newPassword !== confirmPassword) {
                showMessage("New password and confirmation do not match.");
                return;
            }

            showMessage(
                "Password change requires secure backend authentication. " +
                "This will be connected when we integrate Django."
            );

            // Never save passwords in localStorage.
            passwordForm.reset();

        });

    }


    /* =========================================
       5. NOTIFICATION PREFERENCES
    ========================================= */

    const notificationForm = document.getElementById(
        "notificationSettingsForm"
    );

    const notificationFields = [
        "newOrderNotification",
        "paymentNotification",
        "productNotification",
        "promotionNotification"
    ];

    function loadNotificationSettings() {

        const settings = getSettings();
        const notifications = settings.notifications || {};

        notificationFields.forEach(function (id) {

            const field = document.getElementById(id);

            if (
                field &&
                typeof notifications[id] === "boolean"
            ) {
                field.checked = notifications[id];
            }

        });

    }

    if (notificationForm) {

        notificationForm.addEventListener("submit", function (event) {

            event.preventDefault();

            const notificationData = {};

            notificationFields.forEach(function (id) {

                const field = document.getElementById(id);

                if (field) {
                    notificationData[id] = field.checked;
                }

            });

            if (updateSettings("notifications", notificationData)) {
                showMessage("Notification preferences saved!");
            }

        });

    }

    loadNotificationSettings();


    /* =========================================
       6. PRIVACY SETTINGS
    ========================================= */

    const privacyForm = document.getElementById(
        "privacySettingsForm"
    );

    const privacyFields = [
        "publicStoreVisibility",
        "showContactInformation"
    ];

    function loadPrivacySettings() {

        const settings = getSettings();
        const privacy = settings.privacy || {};

        privacyFields.forEach(function (id) {

            const field = document.getElementById(id);

            if (
                field &&
                typeof privacy[id] === "boolean"
            ) {
                field.checked = privacy[id];
            }

        });

    }

    if (privacyForm) {

        privacyForm.addEventListener("submit", function (event) {

            event.preventDefault();

            const privacyData = {};

            privacyFields.forEach(function (id) {

                const field = document.getElementById(id);

                if (field) {
                    privacyData[id] = field.checked;
                }

            });

            if (updateSettings("privacy", privacyData)) {
                showMessage("Privacy preferences saved!");
            }

        });

    }

    loadPrivacySettings();


    /* =========================================
       7. STORE PREFERENCES
    ========================================= */

    const storeForm = document.getElementById(
        "storePreferencesForm"
    );

    function loadStorePreferences() {

        const settings = getSettings();
        const store = settings.store || {};

        const availability = document.getElementById(
            "storeAvailability"
        );

        const notice = document.getElementById(
            "storeNotice"
        );

        if (
            availability &&
            typeof store.storeAvailability === "boolean"
        ) {
            availability.checked = store.storeAvailability;
        }

        if (notice && store.storeNotice !== undefined) {
            notice.value = store.storeNotice;
        }

    }

    if (storeForm) {

        storeForm.addEventListener("submit", function (event) {

            event.preventDefault();

            const availability = document.getElementById(
                "storeAvailability"
            );

            const notice = document.getElementById(
                "storeNotice"
            );

            const storeData = {
                storeAvailability: availability.checked,
                storeNotice: notice.value.trim()
            };

            if (updateSettings("store", storeData)) {
                showMessage("Store preferences saved!");
            }

        });

    }

    loadStorePreferences();


    /* =========================================
       8. SETTINGS MENU ACTIVE STATE
    ========================================= */

    const settingsMenuLinks = document.querySelectorAll(
        ".settings-menu-item"
    );

    settingsMenuLinks.forEach(function (link) {

        link.addEventListener("click", function () {

            settingsMenuLinks.forEach(function (item) {
                item.classList.remove("active");
            });

            this.classList.add("active");

        });

    });


    /* =========================================
       9. INITIAL PAGE MESSAGE
    ========================================= */

    console.log("StartupSakhi Seller Settings loaded successfully.");

});
