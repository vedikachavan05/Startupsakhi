
/* =========================================================
   StartupSakhi — Business Compliance JavaScript
   File: js/compliance.js

   Handles:
   1. GST and FSSAI selections
   2. GST certificate upload
   3. FSSAI certificate upload
   4. File type and size validation
   5. Drag and drop uploads
   6. Remove uploaded files
   7. Save answers in localStorage
   8. Save uploaded files in IndexedDB
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {

  const form = document.getElementById("complianceForm");
  const message = document.getElementById("complianceMessage");

  if (!form) return;

  const MAX_FILE_SIZE = 5 * 1024 * 1024;
  const ALLOWED_TYPES = [
    "application/pdf",
    "image/jpeg",
    "image/png"
  ];

  const selectedFiles = {
    gst: null,
    fssai: null
  };

  // -------------------------------------------------------
  // 1. OPEN INDEXEDDB DATABASE
  // -------------------------------------------------------

  function openDatabase() {

    return new Promise((resolve, reject) => {

      const request = indexedDB.open("StartupSakhiDB", 1);

      request.onupgradeneeded = (event) => {

        const database = event.target.result;

        if (!database.objectStoreNames.contains("complianceDocuments")) {
          database.createObjectStore("complianceDocuments");
        }

      };

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);

    });

  }


  // -------------------------------------------------------
  // 2. SAVE FILES IN INDEXEDDB
  // -------------------------------------------------------

  async function saveDocument(key, file) {

    const database = await openDatabase();

    return new Promise((resolve, reject) => {

      const transaction = database.transaction(
        "complianceDocuments",
        "readwrite"
      );

      const store = transaction.objectStore("complianceDocuments");

      store.put(file, key);

      transaction.oncomplete = () => {
        database.close();
        resolve();
      };

      transaction.onerror = () => {
        database.close();
        reject(transaction.error);
      };

    });

  }


  // -------------------------------------------------------
  // 3. REMOVE FILE FROM INDEXEDDB
  // -------------------------------------------------------

  async function deleteDocument(key) {

    const database = await openDatabase();

    return new Promise((resolve, reject) => {

      const transaction = database.transaction(
        "complianceDocuments",
        "readwrite"
      );

      transaction.objectStore("complianceDocuments").delete(key);

      transaction.oncomplete = () => {
        database.close();
        resolve();
      };

      transaction.onerror = () => {
        database.close();
        reject(transaction.error);
      };

    });

  }


  // -------------------------------------------------------
  // 4. DISPLAY FORM MESSAGE
  // -------------------------------------------------------

  function showMessage(text, type) {

    message.textContent = text;
    message.className = "form-message " + type;

  }


  // -------------------------------------------------------
  // 5. HANDLE DOCUMENT UPLOAD
  // -------------------------------------------------------

  function setupUpload(inputId, previewId, fileKey) {

    const input = document.getElementById(inputId);
    const preview = document.getElementById(previewId);
    const uploadBox = document.querySelector(
      `label[for="${inputId}"]`
    );

    if (!input || !preview || !uploadBox) return;

    function handleFile(file) {

      if (!file) return;

      // Validate file type
      if (!ALLOWED_TYPES.includes(file.type)) {

        showMessage(
          "Please upload a PDF, JPG or PNG file.",
          "error"
        );

        input.value = "";
        return;

      }

      // Validate file size
      if (file.size > MAX_FILE_SIZE) {

        showMessage(
          "File size must not exceed 5 MB.",
          "error"
        );

        input.value = "";
        return;

      }

      selectedFiles[fileKey] = file;

      preview.innerHTML = "";

      const fileName = document.createElement("span");
      fileName.className = "file-name";
      fileName.textContent = "✓ " + file.name;

      const removeButton = document.createElement("button");
      removeButton.type = "button";
      removeButton.className = "remove-file";
      removeButton.textContent = "Remove";

      removeButton.addEventListener("click", async () => {

        selectedFiles[fileKey] = null;
        input.value = "";

        preview.innerHTML = "";
        preview.classList.remove("visible");

        try {
          await deleteDocument(fileKey);
        } catch (error) {
          console.error("Could not remove stored document:", error);
        }

      });

      preview.appendChild(fileName);
      preview.appendChild(removeButton);

      preview.classList.add("visible");

      showMessage("", "");

    }


    // File picker
    input.addEventListener("change", () => {

      handleFile(input.files[0]);

    });


    // Drag and drop
    uploadBox.addEventListener("dragover", (event) => {

      event.preventDefault();
      uploadBox.classList.add("drag-over");

    });

    uploadBox.addEventListener("dragleave", () => {

      uploadBox.classList.remove("drag-over");

    });

    uploadBox.addEventListener("drop", (event) => {

      event.preventDefault();
      uploadBox.classList.remove("drag-over");

      const file = event.dataTransfer.files[0];

      if (!file) return;

      handleFile(file);

    });

  }


  // -------------------------------------------------------
  // 6. INITIALISE BOTH UPLOAD FIELDS
  // -------------------------------------------------------

  setupUpload(
    "gstDocument",
    "gstFilePreview",
    "gst"
  );

  setupUpload(
    "fssaiDocument",
    "fssaiFilePreview",
    "fssai"
  );


  // -------------------------------------------------------
  // 7. VIEW GUIDES LINK
  // -------------------------------------------------------

  document.getElementById("viewGuides").addEventListener(
    "click",
    (event) => {

      event.preventDefault();

      showMessage(
        "Compliance guides will be available here soon.",
        "success"
      );

    }
  );


  // -------------------------------------------------------
  // 8. FORM SUBMISSION
  // -------------------------------------------------------

  form.addEventListener("submit", async (event) => {

    event.preventDefault();

    const gstStatus = document.querySelector(
      'input[name="gstStatus"]:checked'
    );

    const fssaiStatus = document.querySelector(
      'input[name="fssaiStatus"]:checked'
    );

    // Both compliance questions need an answer.
    // Document uploads are optional.

    if (!gstStatus || !fssaiStatus) {

      showMessage(
        "Please answer both compliance questions. You can upload documents later.",
        "error"
      );

      return;

    }

    const completeButton = form.querySelector(".complete-button");

    completeButton.disabled = true;
    completeButton.textContent = "Saving details...";

    try {

      // Save selected documents in IndexedDB
      if (selectedFiles.gst) {
        await saveDocument("gst", selectedFiles.gst);
      }

      if (selectedFiles.fssai) {
        await saveDocument("fssai", selectedFiles.fssai);
      }

      // Save compliance answers and document names
      const complianceDetails = {

        gstStatus: gstStatus.value,
        fssaiStatus: fssaiStatus.value,

        gstDocument: selectedFiles.gst
          ? selectedFiles.gst.name
          : null,

        fssaiDocument: selectedFiles.fssai
          ? selectedFiles.fssai.name
          : null,

        completedAt: new Date().toISOString()

      };

      localStorage.setItem(
        "sellerComplianceDetails",
        JSON.stringify(complianceDetails)
      );

      showMessage(
  "Your compliance details have been saved successfully! Redirecting to your dashboard...",
  "success"
);

completeButton.textContent = "Setup completed ✓";

// Save verification status separately
localStorage.setItem("sellerVerificationStatus", "pending");

// Redirect to Seller Dashboard
setTimeout(() => {
  window.location.href = "sellerdashboard.html";
}, 1500);
    } catch (error) {

      console.error("Compliance saving error:", error);

      showMessage(
        "Something went wrong while saving. Please try again.",
        "error"
      );

      completeButton.disabled = false;
      completeButton.innerHTML = 'Complete setup <span>→</span>';

    }

  });


  // -------------------------------------------------------
  // 9. RESTORE PREVIOUSLY SAVED ANSWERS
  // -------------------------------------------------------

  try {

    const savedDetails = JSON.parse(
      localStorage.getItem("sellerComplianceDetails")
    );

    if (savedDetails) {

      const gstRadio = document.querySelector(
        `input[name="gstStatus"][value="${savedDetails.gstStatus}"]`
      );

      const fssaiRadio = document.querySelector(
        `input[name="fssaiStatus"][value="${savedDetails.fssaiStatus}"]`
      );

      if (gstRadio) gstRadio.checked = true;
      if (fssaiRadio) fssaiRadio.checked = true;

    }

  } catch (error) {

    console.error("Could not restore compliance details:", error);

  }

});
