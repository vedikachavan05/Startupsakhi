
document.addEventListener("DOMContentLoaded", function () {

    // ==========================================
    // 1. PERSONAL AND BUSINESS INFORMATION
    // ==========================================

    function setupEditSection(sectionName) {

        const form = document.getElementById(
            sectionName + "InfoForm"
        );

        const editButton = document.querySelector(
            `[data-edit-section="${sectionName}"]`
        );

        const cancelButton = document.querySelector(
            `[data-cancel-section="${sectionName}"]`
        );

        const actions = document.getElementById(
            sectionName + "Actions"
        );

        if (!form || !editButton || !cancelButton || !actions) {
            return;
        }

        const fields = form.querySelectorAll(
            "input, textarea, select"
        );

        let originalValues = {};

        // Edit button
        editButton.addEventListener("click", function () {

            originalValues = {};

            fields.forEach(function (field) {

                originalValues[field.id] = field.value;

                field.readOnly = false;
                field.disabled = false;

            });

            editButton.style.display = "none";
            actions.style.display = "flex";

        });

        // Save button
        form.addEventListener("submit", function (event) {

            event.preventDefault();

            fields.forEach(function (field) {
                field.readOnly = true;
                field.disabled = false;
            });

            editButton.style.display = "inline-flex";
            actions.style.display = "none";

            alert("Information updated successfully!");

        });

        // Cancel button
        cancelButton.addEventListener("click", function () {

            fields.forEach(function (field) {

                if (originalValues[field.id] !== undefined) {
                    field.value = originalValues[field.id];
                }

                field.readOnly = true;
                field.disabled = false;

            });

            editButton.style.display = "inline-flex";
            actions.style.display = "none";

        });

    }

    // Activate both sections
    setupEditSection("personal");
    setupEditSection("business");


    // ==========================================
    // 2. NOTIFICATION BUTTON
    // ==========================================

    const notificationButton = document.getElementById(
        "notificationButton"
    );

    if (notificationButton) {

        notificationButton.addEventListener("click", function () {

            window.location.href = "notifications.html";

        });

    }

});
