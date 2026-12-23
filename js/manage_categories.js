
/* =====================================================
   STARTUPSAKHI — MANAGE CATEGORIES JS
===================================================== */

document.addEventListener("DOMContentLoaded", function () {

    const tableBody = document.getElementById("categoryTableBody");

    const totalCategories = document.getElementById("totalCategories");
    const activeCategories = document.getElementById("activeCategories");
    const inactiveCategories = document.getElementById("inactiveCategories");
    const totalCategoryProducts = document.getElementById("totalCategoryProducts");

    const categorySearch = document.getElementById("categorySearch");
    const categoryStatusFilter = document.getElementById("categoryStatusFilter");
    const categoryEmptyMessage = document.getElementById("categoryEmptyMessage");

    const categoryModal = document.getElementById("categoryModal");
    const categoryModalTitle = document.getElementById("categoryModalTitle");

    const categoryForm = document.getElementById("categoryForm");
    const categoryName = document.getElementById("categoryName");
    const categoryDescription = document.getElementById("categoryDescription");
    const categoryIcon = document.getElementById("categoryIcon");
    const editingCategoryIndex = document.getElementById("editingCategoryIndex");

    const openAddCategory = document.getElementById("openAddCategory");
    const closeCategoryModal = document.getElementById("closeCategoryModal");
    const cancelCategory = document.getElementById("cancelCategory");

    if (!tableBody || !categoryForm) {
        console.error("Manage Categories: Required HTML elements are missing.");
        return;
    }

    // ==========================================
    // ESCAPE HTML
    // ==========================================

    function escapeHTML(value) {
        return String(value).replace(/[&<>"']/g, function (character) {
            return {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            }[character];
        });
    }

    // ==========================================
    // GET CATEGORY ROWS
    // ==========================================

    function getCategoryRows() {
        return Array.from(tableBody.querySelectorAll("tr[data-name]"));
    }

    // ==========================================
    // UPDATE STATISTICS
    // ==========================================

    function updateStatistics() {

        const rows = getCategoryRows();

        let activeCount = 0;
        let inactiveCount = 0;
        let productCount = 0;

        rows.forEach(row => {

            const status = row.dataset.status;
            const products = Number(row.dataset.products) || 0;

            if (status === "active") {
                activeCount++;
            } else {
                inactiveCount++;
            }

            productCount += products;

        });

        totalCategories.textContent = rows.length;
        activeCategories.textContent = activeCount;
        inactiveCategories.textContent = inactiveCount;
        totalCategoryProducts.textContent = productCount;
    }

    // ==========================================
    // RENDER CATEGORY ROW
    // ==========================================

    function createCategoryRow(name, description, icon, products = 0, status = "active") {

        const row = document.createElement("tr");

        row.dataset.name = name;
        row.dataset.description = description;
        row.dataset.products = products;
        row.dataset.status = status;

        const safeName = escapeHTML(name);
        const safeDescription = escapeHTML(description);
        const safeIcon = escapeHTML(icon || "📦");

        row.innerHTML = `
            <td>
                <div class="category-name-cell">
                    <span class="category-symbol">${safeIcon}</span>
                    <strong>${safeName}</strong>
                </div>
            </td>

            <td>${safeDescription}</td>

            <td>${products}</td>

            <td>
                <span class="category-status ${status}">
                    ${status === "active" ? "Active" : "Inactive"}
                </span>
            </td>

            <td>
                <div class="category-actions">

                    <button class="category-action-btn edit-btn">
                        Edit
                    </button>

                    <button class="category-action-btn toggle-btn">
                        ${status === "active" ? "Deactivate" : "Activate"}
                    </button>

                    <button class="category-action-btn delete-btn">
                        Delete
                    </button>

                </div>
            </td>
        `;

        return row;
    }

    // ==========================================
    // SEARCH AND FILTER
    // ==========================================

    function filterCategories() {

        const searchText = categorySearch.value.toLowerCase().trim();
        const selectedStatus = categoryStatusFilter.value;

        let visibleCount = 0;

        getCategoryRows().forEach(row => {

            const name = row.dataset.name.toLowerCase();
            const description = row.dataset.description.toLowerCase();

            const matchesSearch =
                name.includes(searchText) ||
                description.includes(searchText);

            const matchesStatus =
                selectedStatus === "all" ||
                row.dataset.status === selectedStatus;

            const visible = matchesSearch && matchesStatus;

            row.hidden = !visible;

            if (visible) {
                visibleCount++;
            }

        });

        categoryEmptyMessage.hidden = visibleCount !== 0;
    }

    categorySearch.addEventListener("input", filterCategories);
    categoryStatusFilter.addEventListener("change", filterCategories);

    // ==========================================
    // OPEN ADD CATEGORY MODAL
    // ==========================================

    openAddCategory.addEventListener("click", function () {

        categoryForm.reset();

        editingCategoryIndex.value = "";

        categoryModalTitle.textContent = "Add New Category";

        categoryModal.hidden = false;

    });

    // ==========================================
    // CLOSE MODAL
    // ==========================================

    function closeModal() {
        categoryModal.hidden = true;
        categoryForm.reset();
        editingCategoryIndex.value = "";
    }

    closeCategoryModal.addEventListener("click", closeModal);
    cancelCategory.addEventListener("click", closeModal);

    categoryModal.addEventListener("click", function (event) {
        if (event.target === categoryModal) {
            closeModal();
        }
    });

    // ==========================================
    // ADD / EDIT CATEGORY
    // ==========================================

    categoryForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const name = categoryName.value.trim();
        const description = categoryDescription.value.trim();
        const icon = categoryIcon.value.trim() || "📦";

        if (!name || !description) {
            alert("Please enter category name and description.");
            return;
        }

        const rows = getCategoryRows();

        const editIndex = editingCategoryIndex.value;

        // Check duplicate category names
        const duplicate = rows.some((row, index) => {

            if (editIndex !== "" && index === Number(editIndex)) {
                return false;
            }

            return row.dataset.name.toLowerCase() === name.toLowerCase();

        });

        if (duplicate) {
            alert("This category already exists.");
            return;
        }

        // EDIT EXISTING CATEGORY
        if (editIndex !== "") {

            const row = rows[Number(editIndex)];

            if (!row) {
                alert("Category could not be found.");
                return;
            }

            const products = Number(row.dataset.products) || 0;
            const status = row.dataset.status;

            const updatedRow = createCategoryRow(
                name,
                description,
                icon,
                products,
                status
            );

            row.replaceWith(updatedRow);

            alert("Category updated successfully!");

        }

        // ADD NEW CATEGORY
        else {

            const newRow = createCategoryRow(
                name,
                description,
                icon,
                0,
                "active"
            );

            tableBody.appendChild(newRow);

            alert("New category added successfully!");

        }

        closeModal();
        updateStatistics();
        filterCategories();

    });

    // ==========================================
    // TABLE ACTIONS
    // ==========================================

    tableBody.addEventListener("click", function (event) {

        const button = event.target.closest("button");

        if (!button) return;

        const row = button.closest("tr[data-name]");

        if (!row) return;

        const rows = getCategoryRows();
        const index = rows.indexOf(row);

        // EDIT CATEGORY
        if (button.classList.contains("edit-btn")) {

            categoryName.value = row.dataset.name;
            categoryDescription.value = row.dataset.description;

            const iconElement = row.querySelector(".category-symbol");
            categoryIcon.value = iconElement.textContent.trim();

            editingCategoryIndex.value = index;

            categoryModalTitle.textContent = "Edit Category";

            categoryModal.hidden = false;

        }

        // ACTIVATE / DEACTIVATE
        else if (button.classList.contains("toggle-btn")) {

            if (row.dataset.status === "active") {

                const confirmDeactivate = confirm(
                    "Are you sure you want to deactivate this category?"
                );

                if (!confirmDeactivate) return;

                row.dataset.status = "inactive";

            } else {

                row.dataset.status = "active";

            }

            const statusBadge = row.querySelector(".category-status");

            statusBadge.className = `category-status ${row.dataset.status}`;

            statusBadge.textContent =
                row.dataset.status === "active" ? "Active" : "Inactive";

            button.textContent =
                row.dataset.status === "active" ? "Deactivate" : "Activate";

            updateStatistics();
            filterCategories();

        }

        // DELETE CATEGORY
        else if (button.classList.contains("delete-btn")) {

            const products = Number(row.dataset.products) || 0;

            if (products > 0) {
                alert(
                    "This category contains " + products +
                    " products. Reassign or remove those products before deleting this category."
                );
                return;
            }

            const confirmDelete = confirm(
                "Are you sure you want to delete this category?"
            );

            if (!confirmDelete) return;

            row.remove();

            updateStatistics();
            filterCategories();

            alert("Category deleted successfully!");

        }

    });

    // ==========================================
    // INITIALISE
    // ==========================================

    updateStatistics();
    filterCategories();

});
