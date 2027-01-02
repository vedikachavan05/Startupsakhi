
/* =====================================================
   STARTUPSAKHI — MANAGE CATEGORIES JS
   Django Backend Connected
===================================================== */

document.addEventListener("DOMContentLoaded", function () {

    const API = "/store/admin/categories/";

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

    let categories = [];

    if (!tableBody || !categoryForm) {
        console.error("Manage Categories: Required HTML elements are missing.");
        return;
    }

    // ==========================================
    // CSRF TOKEN
    // ==========================================

    function getCookie(name) {
        const cookies = document.cookie ? document.cookie.split(";") : [];

        for (let cookie of cookies) {
            cookie = cookie.trim();

            if (cookie.startsWith(name + "=")) {
                return decodeURIComponent(cookie.substring(name.length + 1));
            }
        }

        return "";
    }

    // ==========================================
    // ESCAPE HTML
    // ==========================================

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, function (character) {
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
    // LOAD CATEGORIES FROM DATABASE
    // ==========================================

    async function loadCategories() {

        try {

            const response = await fetch(API, {
                credentials: "same-origin"
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Unable to load categories.");
            }

            categories = data.categories || [];

            totalCategories.textContent = data.total_categories;
            activeCategories.textContent = data.active_categories;
            inactiveCategories.textContent = data.inactive_categories;

            // Product count is intentionally not connected.
            totalCategoryProducts.textContent = "—";

            renderCategories();

        } catch (error) {

            console.error("Category loading error:", error);
            alert(error.message || "Unable to load categories.");

        }
    }

    // ==========================================
    // RENDER CATEGORY ROWS
    // ==========================================

    function renderCategories() {

        const searchText = categorySearch.value.toLowerCase().trim();
        const selectedStatus = categoryStatusFilter.value;

        const filteredCategories = categories.filter(category => {

            const name = category.name.toLowerCase();
            const description = (category.description || "").toLowerCase();

            const matchesSearch =
                name.includes(searchText) ||
                description.includes(searchText);

            const status = category.is_active ? "active" : "inactive";

            const matchesStatus =
                selectedStatus === "all" ||
                status === selectedStatus;

            return matchesSearch && matchesStatus;

        });

        tableBody.innerHTML = "";

        filteredCategories.forEach(category => {

            const status = category.is_active ? "active" : "inactive";

            const row = document.createElement("tr");

            row.innerHTML = `
                <td>
                    <div class="category-name-cell">
                        <span class="category-symbol">▦</span>
                        <strong>${escapeHTML(category.name)}</strong>
                    </div>
                </td>

                <td>${escapeHTML(category.description || "—")}</td>

                <td>—</td>

                <td>
                    <span class="category-status ${status}">
                        ${status === "active" ? "Active" : "Inactive"}
                    </span>
                </td>

                <td>
                    <div class="category-actions">

                        <button
                            type="button"
                            class="category-action-btn edit-btn">
                            Edit
                        </button>

                        <button
                            type="button"
                            class="category-action-btn toggle-btn">
                            ${status === "active" ? "Deactivate" : "Activate"}
                        </button>

                    </div>
                </td>
            `;

            row.dataset.id = category.id;

            tableBody.appendChild(row);

        });

        categoryEmptyMessage.hidden = filteredCategories.length !== 0;
    }

    // ==========================================
    // SEARCH AND FILTER
    // ==========================================

    categorySearch.addEventListener("input", renderCategories);

    categoryStatusFilter.addEventListener("change", renderCategories);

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

    categoryForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const categoryId = editingCategoryIndex.value;

        const name = categoryName.value.trim();
        const description = categoryDescription.value.trim();

        if (!name || !description) {
            alert("Please enter category name and description.");
            return;
        }

        const payload = {
            id: categoryId ? Number(categoryId) : null,
            name: name,
            description: description
        };

        try {

            const response = await fetch(API + "save/", {
                method: "POST",
                credentials: "same-origin",
                headers: {
                    "Content-Type": "application/json",
                    "X-CSRFToken": getCookie("csrftoken")
                },
                body: JSON.stringify(payload)
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Unable to save category.");
            }

            alert(data.message);

            closeModal();

            await loadCategories();

        } catch (error) {

            console.error("Save category error:", error);
            alert(error.message || "Unable to save category.");

        }

    });

    // ==========================================
    // TABLE ACTIONS
    // ==========================================

    tableBody.addEventListener("click", async function (event) {

        const button = event.target.closest("button");

        if (!button) return;

        const row = button.closest("tr");

        if (!row) return;

        const categoryId = Number(row.dataset.id);

        const category = categories.find(
            item => item.id === categoryId
        );

        if (!category) return;

        // EDIT CATEGORY
        if (button.classList.contains("edit-btn")) {

            categoryName.value = category.name;

            categoryDescription.value = category.description || "";

            categoryIcon.value = "";

            editingCategoryIndex.value = category.id;

            categoryModalTitle.textContent = "Edit Category";

            categoryModal.hidden = false;

        }

        // ACTIVATE / DEACTIVATE
        else if (button.classList.contains("toggle-btn")) {

            const newStatus = !category.is_active;

            const confirmation = confirm(
                `Are you sure you want to ${newStatus ? "activate" : "deactivate"} this category?`
            );

            if (!confirmation) return;

            try {

                const response = await fetch(
                    API + category.id + "/status/",
                    {
                        method: "POST",
                        credentials: "same-origin",
                        headers: {
                            "Content-Type": "application/json",
                            "X-CSRFToken": getCookie("csrftoken")
                        },
                        body: JSON.stringify({
                            is_active: newStatus
                        })
                    }
                );

                const data = await response.json();

                if (!response.ok || !data.success) {
                    throw new Error(data.message || "Unable to update category.");
                }

                await loadCategories();

            } catch (error) {

                console.error("Category status error:", error);
                alert(error.message || "Unable to update category.");

            }

        }

    });

    // ==========================================
    // INITIALISE
    // ==========================================

    loadCategories();

});
