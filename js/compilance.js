
/* =========================================================
   STARTUPSAKHI — BUSINESS COMPLIANCE
   Django Backend Connected
========================================================= */

document.addEventListener("DOMContentLoaded", () => {

    const form = document.getElementById("complianceForm");
    const message = document.getElementById("complianceMessage");

    if (!form) return;

    const completeButton = form.querySelector(".complete-button");

    const selectedFiles = {
        gst: null,
        fssai: null
    };

    const removeExisting = {
        gst: false,
        fssai: false
    };

    const MAX_FILE_SIZE = 5 * 1024 * 1024;

    const ALLOWED_TYPES = [
        "application/pdf",
        "image/jpeg",
        "image/png"
    ];

    // =========================================
    // CSRF COOKIE
    // =========================================

    function getCookie(name) {

        let cookieValue = null;

        document.cookie.split(";").forEach(cookie => {

            cookie = cookie.trim();

            if (cookie.startsWith(name + "=")) {
                cookieValue = decodeURIComponent(
                    cookie.substring(name.length + 1)
                );
            }

        });

        return cookieValue;
    }

    // =========================================
    // MESSAGE
    // =========================================

    function showMessage(text, type) {

        message.textContent = text;
        message.className = "form-message " + type;

    }

    // =========================================
    // DISPLAY DOCUMENT
    // =========================================

    function displayFile(preview, fileName, fileUrl, fileKey) {

        preview.innerHTML = "";

        const name = document.createElement("span");
        name.className = "file-name";
        name.textContent = "✓ " + fileName;

        if (fileUrl) {

            const link = document.createElement("a");
            link.href = fileUrl;
            link.target = "_blank";
            link.rel = "noopener noreferrer";
            link.textContent = " View";

            preview.appendChild(name);
            preview.appendChild(link);

        } else {
            preview.appendChild(name);
        }

        const removeButton = document.createElement("button");

        removeButton.type = "button";
        removeButton.className = "remove-file";
        removeButton.textContent = "Remove";

        removeButton.addEventListener("click", () => {

            selectedFiles[fileKey] = null;
            removeExisting[fileKey] = true;

            const input = document.getElementById(
                fileKey === "gst" ? "gstDocument" : "fssaiDocument"
            );

            input.value = "";

            preview.innerHTML = "";
            preview.classList.remove("visible");

        });

        preview.appendChild(removeButton);
        preview.classList.add("visible");

    }

    // =========================================
    // FILE UPLOAD HANDLING
    // =========================================

    function setupUpload(inputId, previewId, fileKey) {

        const input = document.getElementById(inputId);
        const preview = document.getElementById(previewId);

        const uploadBox = document.querySelector(
            `label[for="${inputId}"]`
        );

        function handleFile(file) {

            if (!file) return;

            if (!ALLOWED_TYPES.includes(file.type)) {

                showMessage(
                    "Please upload a PDF, JPG or PNG file.",
                    "error"
                );

                input.value = "";
                return;

            }

            if (file.size > MAX_FILE_SIZE) {

                showMessage(
                    "File size must not exceed 5 MB.",
                    "error"
                );

                input.value = "";
                return;

            }

            selectedFiles[fileKey] = file;
            removeExisting[fileKey] = false;

            displayFile(
                preview,
                file.name,
                null,
                fileKey
            );

            showMessage("", "");

        }

        input.addEventListener("change", () => {
            handleFile(input.files[0]);
        });

        uploadBox.addEventListener("dragover", event => {

            event.preventDefault();
            uploadBox.classList.add("drag-over");

        });

        uploadBox.addEventListener("dragleave", () => {

            uploadBox.classList.remove("drag-over");

        });

        uploadBox.addEventListener("drop", event => {

            event.preventDefault();

            uploadBox.classList.remove("drag-over");

            handleFile(event.dataTransfer.files[0]);

        });

    }

    setupUpload("gstDocument", "gstFilePreview", "gst");

    setupUpload("fssaiDocument", "fssaiFilePreview", "fssai");

    // =========================================
    // VIEW GUIDES
    // =========================================

    const viewGuides = document.getElementById("viewGuides");

    if (viewGuides) {

        viewGuides.addEventListener("click", event => {

            event.preventDefault();
            window.location.href = "viewguide.html";

        });

    }

    // =========================================
    // LOAD SAVED COMPLIANCE INFORMATION
    // =========================================

    async function loadCompliance() {

        try {

            const response = await fetch(
                "/store/seller/compliance/get/",
                {
                    method: "GET",
                    credentials: "same-origin"
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || "Could not load compliance information."
                );
            }

            const profile = data.profile;

            if (!profile) return;

            const gstRadio = document.querySelector(
                `input[name="gstStatus"][value="${profile.gst_status}"]`
            );

            const fssaiRadio = document.querySelector(
                `input[name="fssaiStatus"][value="${profile.fssai_status}"]`
            );

            if (gstRadio) gstRadio.checked = true;
            if (fssaiRadio) fssaiRadio.checked = true;

            if (profile.gst_document) {

                const fileName = profile.gst_document.split("/").pop();

                displayFile(
                    document.getElementById("gstFilePreview"),
                    fileName,
                    profile.gst_document,
                    "gst"
                );

            }

            if (profile.fssai_document) {

                const fileName = profile.fssai_document.split("/").pop();

                displayFile(
                    document.getElementById("fssaiFilePreview"),
                    fileName,
                    profile.fssai_document,
                    "fssai"
                );

            }

        } catch (error) {

            console.error("Compliance loading error:", error);

        }

    }

    loadCompliance();

    // =========================================
    // SAVE COMPLIANCE INFORMATION
    // =========================================

    form.addEventListener("submit", async event => {

        event.preventDefault();

        const gstStatus = document.querySelector(
            'input[name="gstStatus"]:checked'
        );

        const fssaiStatus = document.querySelector(
            'input[name="fssaiStatus"]:checked'
        );

        if (!gstStatus || !fssaiStatus) {

            showMessage(
                "Please answer both compliance questions. Documents are optional.",
                "error"
            );

            return;

        }

        const formData = new FormData();

        formData.append("gstStatus", gstStatus.value);
        formData.append("fssaiStatus", fssaiStatus.value);

        if (selectedFiles.gst) {
            formData.append("gstDocument", selectedFiles.gst);
        }

        if (selectedFiles.fssai) {
            formData.append("fssaiDocument", selectedFiles.fssai);
        }

        formData.append(
            "removeGstDocument",
            removeExisting.gst ? "true" : "false"
        );

        formData.append(
            "removeFssaiDocument",
            removeExisting.fssai ? "true" : "false"
        );

        completeButton.disabled = true;
        completeButton.textContent = "Saving details...";

        try {

            const response = await fetch(
                "/store/seller/compliance/save/",
                {
                    method: "POST",

                    headers: {
                        "X-CSRFToken": getCookie("csrftoken")
                    },

                    body: formData,

                    credentials: "same-origin"
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {

                throw new Error(
                    data.message || "Unable to save compliance details."
                );

            }

            showMessage(
                "Compliance details saved successfully! Redirecting...",
                "success"
            );

            completeButton.textContent = "Setup completed ✓";

            setTimeout(() => {

                window.location.href = "sellerdashboard.html";

            }, 1500);

        } catch (error) {

            console.error("Compliance saving error:", error);

            showMessage(error.message, "error");

            completeButton.disabled = false;

            completeButton.innerHTML =
                'Complete setup <span>→</span>';

        }

    });

});
