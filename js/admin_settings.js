
/* =========================================================
   STARTUPSAKHI — ADMIN SETTINGS
   Django Database Connected
========================================================= */

document.addEventListener("DOMContentLoaded", function () {

    const API_URL = "/store/admin/settings/";
    const SAVE_URL = "/store/admin/settings/save/";
    const PASSWORD_URL = "/store/admin/settings/password/";

    /* =========================================
       CSRF + API HELPERS
    ========================================= */

    function getCookie(name) {
        const cookies = document.cookie.split(";");

        for (let cookie of cookies) {
            cookie = cookie.trim();

            if (cookie.startsWith(name + "=")) {
                return decodeURIComponent(cookie.substring(name.length + 1));
            }
        }

        return "";
    }

    async function apiRequest(url, options = {}) {

        const headers = {
            "Content-Type": "application/json",
            ...(options.headers || {})
        };

        if (options.method === "POST") {
            headers["X-CSRFToken"] = getCookie("csrftoken");
        }

        const response = await fetch(url, {
            credentials: "same-origin",
            ...options,
            headers
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || "Something went wrong.");
        }

        return result;
    }


    /* =========================================
       SETTINGS TAB NAVIGATION
    ========================================= */

    const settingsTabs = document.querySelectorAll(".settings-tab");
    const settingsPanels = document.querySelectorAll(".settings-panel");

    settingsTabs.forEach(tab => {

        tab.addEventListener("click", function () {

            settingsTabs.forEach(item => item.classList.remove("active"));
            settingsPanels.forEach(panel => panel.classList.remove("active"));

            this.classList.add("active");

            const panel = document.getElementById(this.dataset.tab);

            if (panel) {
                panel.classList.add("active");
            }

        });

    });


    /* =========================================
       MOBILE SIDEBAR
    ========================================= */

    const menuToggle = document.getElementById("menuToggle");
    const adminSidebar = document.getElementById("adminSidebar");

    if (menuToggle && adminSidebar) {

        menuToggle.addEventListener("click", function () {

            const isOpen = adminSidebar.classList.toggle("active");

            menuToggle.setAttribute("aria-expanded", isOpen);

        });

        document.addEventListener("click", function (event) {

            if (
                window.innerWidth <= 900 &&
                adminSidebar.classList.contains("active") &&
                !adminSidebar.contains(event.target) &&
                !menuToggle.contains(event.target)
            ) {
                adminSidebar.classList.remove("active");
                menuToggle.setAttribute("aria-expanded", "false");
            }

        });

    }


    /* =========================================
       MANAGE USERS SUBMENU
    ========================================= */

    const usersMenuToggle = document.getElementById("usersMenuToggle");
    const usersGroup = document.getElementById("usersGroup");

    if (usersMenuToggle && usersGroup) {

        usersMenuToggle.addEventListener("click", function () {

            const isOpen = usersGroup.classList.toggle("open");

            usersMenuToggle.setAttribute("aria-expanded", isOpen);

        });

    }


    /* =========================================
       PROFILE ELEMENTS
    ========================================= */

    const profileForm = document.getElementById("profileForm");

    const adminName = document.getElementById("adminName");
    const adminEmail = document.getElementById("adminEmail");
    const adminPhone = document.getElementById("adminPhone");

    const profilePreviewName = document.getElementById("profilePreviewName");
    const settingsAvatar = document.getElementById("settingsAvatar");

    function updateProfilePreview() {

        const name = adminName.value.trim() || "Admin Name";
        const initial = name.charAt(0).toUpperCase();

        profilePreviewName.textContent = name;
        settingsAvatar.textContent = initial;

        const headerName = document.querySelector(".profile-name");
        const headerAvatar = document.querySelector(".profile-avatar");

        if (headerName) headerName.textContent = name;
        if (headerAvatar) headerAvatar.textContent = initial;

    }

    adminName.addEventListener("input", updateProfilePreview);


    /* =========================================
       LOAD ALL SETTINGS FROM DATABASE
    ========================================= */

    async function loadSettings() {

        try {

            const result = await apiRequest(API_URL);

            // PROFILE

            const profile = result.profile;

            adminName.value = profile.name || "";
            adminEmail.value = profile.email || "";
            adminPhone.value = profile.phone || "";

            updateProfilePreview();


            // NOTIFICATIONS

            const notifications = result.notifications;

            document.querySelectorAll("[data-setting]").forEach(input => {

                const key = input.dataset.setting;

                if (typeof notifications[key] === "boolean") {
                    input.checked = notifications[key];
                }

            });


            // PLATFORM

            const platform = result.platform;

            document.getElementById("platformName").value = platform.name || "";
            document.getElementById("supportEmail").value = platform.email || "";
            document.getElementById("platformDescription").value =
                platform.description || "";


            // GENERAL PREFERENCES

            const preferences = result.preferences;

            document.getElementById("languagePreference").value =
                preferences.language || "English";

            document.getElementById("timezonePreference").value =
                preferences.timezone || "Asia/Kolkata";

            document.getElementById("compactView").checked =
                preferences.compactView === true;

            document.body.classList.toggle(
                "admin-compact-view",
                preferences.compactView === true
            );

            console.log("Admin settings loaded from database.");

        } catch (error) {

            console.error("Unable to load admin settings:", error);

            alert("Unable to load settings: " + error.message);

        }

    }


    /* =========================================
       SAVE PROFILE
    ========================================= */

    if (profileForm) {

        profileForm.addEventListener("submit", async function (event) {

            event.preventDefault();

            const data = {
                section: "profile",
                name: adminName.value.trim(),
                email: adminEmail.value.trim(),
                phone: adminPhone.value.trim()
            };

            if (!data.name || !data.email) {
                alert("Please enter your name and email.");
                return;
            }

            try {

                const result = await apiRequest(SAVE_URL, {
                    method: "POST",
                    body: JSON.stringify(data)
                });

                updateProfilePreview();

                alert(result.message);

            } catch (error) {

                alert(error.message);

            }

        });

    }


    /* =========================================
       CHANGE PASSWORD
    ========================================= */

    const passwordForm = document.getElementById("passwordForm");

    if (passwordForm) {

        passwordForm.addEventListener("submit", async function (event) {

            event.preventDefault();

            const currentPassword =
                document.getElementById("currentPassword").value;

            const newPassword =
                document.getElementById("newPassword").value;

            const confirmPassword =
                document.getElementById("confirmPassword").value;

            if (newPassword.length < 8) {
                alert("Password must contain at least 8 characters.");
                return;
            }

            if (newPassword !== confirmPassword) {
                alert("New passwords do not match.");
                return;
            }

            if (currentPassword === newPassword) {
                alert("Please choose a different password.");
                return;
            }

            try {

                const result = await apiRequest(PASSWORD_URL, {
                    method: "POST",
                    body: JSON.stringify({
                        currentPassword,
                        newPassword,
                        confirmPassword
                    })
                });

                passwordForm.reset();

                alert(result.message);

            } catch (error) {

                alert(error.message);

            }

        });

    }


    /* =========================================
       SAVE NOTIFICATIONS
    ========================================= */

    const saveNotificationsButton =
        document.getElementById("saveNotifications");

    if (saveNotificationsButton) {

        saveNotificationsButton.addEventListener("click", async function () {

            const notifications = {
                section: "notifications"
            };

            document.querySelectorAll("[data-setting]").forEach(input => {
                notifications[input.dataset.setting] = input.checked;
            });

            try {

                const result = await apiRequest(SAVE_URL, {
                    method: "POST",
                    body: JSON.stringify(notifications)
                });

                alert(result.message);

            } catch (error) {

                alert(error.message);

            }

        });

    }


    /* =========================================
       SAVE PLATFORM SETTINGS
    ========================================= */

    const platformForm = document.getElementById("platformForm");

    if (platformForm) {

        platformForm.addEventListener("submit", async function (event) {

            event.preventDefault();

            const data = {
                section: "platform",
                name: document.getElementById("platformName").value.trim(),
                email: document.getElementById("supportEmail").value.trim(),
                description: document.getElementById("platformDescription").value.trim()
            };

            if (!data.name || !data.email) {
                alert("Please enter platform name and support email.");
                return;
            }

            try {

                const result = await apiRequest(SAVE_URL, {
                    method: "POST",
                    body: JSON.stringify(data)
                });

                alert(result.message);

            } catch (error) {

                alert(error.message);

            }

        });

    }


    /* =========================================
       SAVE GENERAL PREFERENCES
    ========================================= */

    const savePreferencesButton =
        document.getElementById("savePreferences");

    if (savePreferencesButton) {

        savePreferencesButton.addEventListener("click", async function () {

            const data = {
                section: "preferences",
                language: document.getElementById("languagePreference").value,
                timezone: document.getElementById("timezonePreference").value,
                compactView: document.getElementById("compactView").checked
            };

            try {

                const result = await apiRequest(SAVE_URL, {
                    method: "POST",
                    body: JSON.stringify(data)
                });

                document.body.classList.toggle(
                    "admin-compact-view",
                    data.compactView
                );

                alert(result.message);

            } catch (error) {

                alert(error.message);

            }

        });

    }


    /* =========================================
       INITIALIZE
    ========================================= */

    loadSettings();

    console.log("StartupSakhi Admin Settings initialized.");

});
