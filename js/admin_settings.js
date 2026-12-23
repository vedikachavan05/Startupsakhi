
/* =========================================================
   STARTUPSAKHI — ADMIN SETTINGS JS
========================================================= */

document.addEventListener("DOMContentLoaded", function () {

    /* =========================================
       SETTINGS TAB NAVIGATION
    ========================================= */

    const settingsTabs = document.querySelectorAll(".settings-tab");
    const settingsPanels = document.querySelectorAll(".settings-panel");

    settingsTabs.forEach(function (tab) {

        tab.addEventListener("click", function () {

            const target = this.dataset.tab;

            settingsTabs.forEach(function (item) {
                item.classList.remove("active");
            });

            settingsPanels.forEach(function (panel) {
                panel.classList.remove("active");
            });

            this.classList.add("active");

            const selectedPanel = document.getElementById(target);

            if (selectedPanel) {
                selectedPanel.classList.add("active");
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
       PROFILE SETTINGS
    ========================================= */

    const profileForm = document.getElementById("profileForm");

    const adminName = document.getElementById("adminName");
    const adminEmail = document.getElementById("adminEmail");
    const adminPhone = document.getElementById("adminPhone");

    const profilePreviewName = document.getElementById("profilePreviewName");
    const settingsAvatar = document.getElementById("settingsAvatar");

    const profileStorageKey = "startupSakhiAdminProfile";

    function updateProfilePreview() {

        const name = adminName.value.trim() || "Admin Name";

        profilePreviewName.textContent = name;
        settingsAvatar.textContent = name.charAt(0).toUpperCase();

        const headerName = document.querySelector(".profile-name");
        const headerAvatar = document.querySelector(".profile-avatar");

        if (headerName) {
            headerName.textContent = name;
        }

        if (headerAvatar) {
            headerAvatar.textContent = name.charAt(0).toUpperCase();
        }

    }


    // Load saved profile

    const savedProfile = localStorage.getItem(profileStorageKey);

    if (savedProfile) {

        try {

            const profile = JSON.parse(savedProfile);

            adminName.value = profile.name || "Admin Name";
            adminEmail.value = profile.email || "hello@startupsakhi.com";
            adminPhone.value = profile.phone || "";

        } catch (error) {

            console.error("Unable to load saved profile:", error);

        }

    }

    updateProfilePreview();


    if (profileForm) {

        profileForm.addEventListener("submit", function (event) {

            event.preventDefault();

            const profile = {
                name: adminName.value.trim(),
                email: adminEmail.value.trim(),
                phone: adminPhone.value.trim()
            };

            if (!profile.name || !profile.email) {
                alert("Please fill in your name and email.");
                return;
            }

            localStorage.setItem(
                profileStorageKey,
                JSON.stringify(profile)
            );

            updateProfilePreview();

            alert("Profile details saved successfully!");

        });

    }


    adminName.addEventListener("input", updateProfilePreview);


    /* =========================================
       PASSWORD FORM
    ========================================= */

    const passwordForm = document.getElementById("passwordForm");

    if (passwordForm) {

        passwordForm.addEventListener("submit", function (event) {

            event.preventDefault();

            const currentPassword =
                document.getElementById("currentPassword").value;

            const newPassword =
                document.getElementById("newPassword").value;

            const confirmPassword =
                document.getElementById("confirmPassword").value;

            if (!currentPassword || !newPassword || !confirmPassword) {
                alert("Please fill in all password fields.");
                return;
            }

            if (newPassword.length < 8) {
                alert("Your new password must contain at least 8 characters.");
                return;
            }

            if (newPassword !== confirmPassword) {
                alert("New password and confirmation do not match.");
                return;
            }

            if (currentPassword === newPassword) {
                alert("Please choose a different password.");
                return;
            }

            alert(
                "Password details validated. Connect this form to your secure authentication backend to change the actual account password."
            );

            passwordForm.reset();

        });

    }


    /* =========================================
       NOTIFICATION SETTINGS
    ========================================= */

    const notificationInputs = document.querySelectorAll(
        "[data-setting]"
    );

    const notificationStorageKey = "startupSakhiNotifications";

    function loadNotifications() {

        const saved = localStorage.getItem(notificationStorageKey);

        if (!saved) {
            return;
        }

        try {

            const preferences = JSON.parse(saved);

            notificationInputs.forEach(function (input) {

                if (typeof preferences[input.dataset.setting] === "boolean") {
                    input.checked = preferences[input.dataset.setting];
                }

            });

        } catch (error) {

            console.error("Unable to load notification settings:", error);

        }

    }

    loadNotifications();


    const saveNotificationsButton =
        document.getElementById("saveNotifications");

    if (saveNotificationsButton) {

        saveNotificationsButton.addEventListener("click", function () {

            const preferences = {};

            notificationInputs.forEach(function (input) {

                preferences[input.dataset.setting] = input.checked;

            });

            localStorage.setItem(
                notificationStorageKey,
                JSON.stringify(preferences)
            );

            alert("Notification preferences saved successfully!");

        });

    }


    /* =========================================
       PLATFORM SETTINGS
    ========================================= */

    const platformForm = document.getElementById("platformForm");

    const platformStorageKey = "startupSakhiPlatformSettings";

    const platformName = document.getElementById("platformName");
    const supportEmail = document.getElementById("supportEmail");
    const platformDescription =
        document.getElementById("platformDescription");


    // Load saved platform information

    const savedPlatform = localStorage.getItem(platformStorageKey);

    if (savedPlatform) {

        try {

            const platform = JSON.parse(savedPlatform);

            platformName.value = platform.name || "StartupSakhi";
            supportEmail.value =
                platform.email || "hello@startupsakhi.com";

            platformDescription.value =
                platform.description || "A little support for big dreams.";

        } catch (error) {

            console.error("Unable to load platform settings:", error);

        }

    }


    if (platformForm) {

        platformForm.addEventListener("submit", function (event) {

            event.preventDefault();

            const platform = {
                name: platformName.value.trim(),
                email: supportEmail.value.trim(),
                description: platformDescription.value.trim()
            };

            if (!platform.name || !platform.email) {
                alert("Please fill in all required platform details.");
                return;
            }

            localStorage.setItem(
                platformStorageKey,
                JSON.stringify(platform)
            );

            alert("Platform settings saved successfully!");

        });

    }


    /* =========================================
       GENERAL PREFERENCES
    ========================================= */

    const languagePreference =
        document.getElementById("languagePreference");

    const timezonePreference =
        document.getElementById("timezonePreference");

    const compactView = document.getElementById("compactView");

    const preferencesStorageKey = "startupSakhiPreferences";


    // Load saved preferences

    const savedPreferences = localStorage.getItem(preferencesStorageKey);

    if (savedPreferences) {

        try {

            const preferences = JSON.parse(savedPreferences);

            languagePreference.value =
                preferences.language || "English";

            timezonePreference.value =
                preferences.timezone || "Asia/Kolkata";

            compactView.checked =
                preferences.compactView === true;

        } catch (error) {

            console.error("Unable to load preferences:", error);

        }

    }


    const savePreferencesButton =
        document.getElementById("savePreferences");

    if (savePreferencesButton) {

        savePreferencesButton.addEventListener("click", function () {

            const preferences = {

                language: languagePreference.value,

                timezone: timezonePreference.value,

                compactView: compactView.checked

            };

            localStorage.setItem(
                preferencesStorageKey,
                JSON.stringify(preferences)
            );

            document.body.classList.toggle(
                "admin-compact-view",
                compactView.checked
            );

            alert("General preferences saved successfully!");

        });

    }


    // Apply saved compact view

    if (compactView) {

        document.body.classList.toggle(
            "admin-compact-view",
            compactView.checked
        );

    }


    console.log("StartupSakhi Admin Settings loaded successfully.");

});
