
/* =====================================================
   STARTUPSAKHI — MANAGE CUSTOMERS
   Django Backend Connected
===================================================== */

document.addEventListener("DOMContentLoaded", function () {

    const tableBody = document.getElementById("customerTableBody");
    const searchInput = document.getElementById("customerSearch");
    const statusFilter = document.getElementById("customerStatusFilter");

    const totalCustomers = document.getElementById("totalCustomers");
    const pendingCustomers = document.getElementById("pendingCustomers");
    const approvedCustomers = document.getElementById("approvedCustomers");
    const applicationCount = document.getElementById("customerApplicationCount");
    const emptyMessage = document.getElementById("customerEmptyMessage");

    if (!tableBody) return;

    let customers = [];

    // CSRF TOKEN
    function getCSRFToken() {
        const cookie = document.cookie
            .split("; ")
            .find(row => row.startsWith("csrftoken="));

        return cookie ? decodeURIComponent(cookie.split("=")[1]) : "";
    }

    // LOAD CUSTOMERS FROM DATABASE
    async function loadCustomers() {

        try {
            const response = await fetch("/store/admin/customers/");
            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Unable to load customers.");
            }

            customers = data.customers || [];

            renderCustomers();
            updateStatistics();

        } catch (error) {
            console.error("Customer loading error:", error);
            tableBody.innerHTML = `
                <tr>
                    <td colspan="6">Unable to load customers. Please refresh.</td>
                </tr>
            `;
        }
    }

    // UPDATE STATISTICS
    function updateStatistics() {

        const active = customers.filter(c => c.is_active).length;
        const inactive = customers.filter(c => !c.is_active).length;

        totalCustomers.textContent = String(customers.length).padStart(2, "0");
        pendingCustomers.textContent = String(inactive).padStart(2, "0");
        approvedCustomers.textContent = String(active).padStart(2, "0");

        applicationCount.textContent = `${active} Active Accounts`;
    }

    // RENDER CUSTOMER TABLE
    function renderCustomers() {

        const searchText = searchInput.value.trim().toLowerCase();
        const selectedStatus = statusFilter.value;

        const filteredCustomers = customers.filter(customer => {

            const matchesSearch =
                customer.name.toLowerCase().includes(searchText) ||
                customer.email.toLowerCase().includes(searchText) ||
                customer.phone.toLowerCase().includes(searchText);

            const status = customer.is_active ? "active" : "inactive";

            const matchesStatus =
                selectedStatus === "all" || selectedStatus === status;

            return matchesSearch && matchesStatus;
        });

        tableBody.innerHTML = "";

        emptyMessage.hidden = filteredCustomers.length !== 0;

        filteredCustomers.forEach(customer => {

            const status = customer.is_active ? "active" : "inactive";
            const statusLabel = customer.is_active ? "Active" : "Inactive";

            const row = document.createElement("tr");
            row.dataset.id = customer.id;
            row.dataset.status = status;

            row.innerHTML = `
                <td>
                    <div class="customer-person">
                        <span>${escapeHTML(customer.name)}</span>
                    </div>
                </td>

                <td>${escapeHTML(customer.email || "—")}</td>

                <td>${escapeHTML(customer.phone || "—")}</td>

                <td>${escapeHTML(customer.registered_date || "—")}</td>

                <td>
                    <span class="customer-status ${status}">
                        ${statusLabel}
                    </span>
                </td>

                <td class="customer-actions">
                    <button class="customer-btn details-btn"
                            data-action="details">
                        View Details
                    </button>

                    <button class="customer-btn ${customer.is_active ? "remove-btn" : "accept-btn"}"
                            data-action="toggle">
                        ${customer.is_active ? "Deactivate" : "Activate"}
                    </button>
                </td>
            `;

            tableBody.appendChild(row);

            const detailRow = document.createElement("tr");
            detailRow.className = "customer-detail-row";
            detailRow.hidden = true;

            detailRow.innerHTML = `
                <td colspan="6">
                    <div class="customer-details">
                        <p><strong>Customer:</strong> ${escapeHTML(customer.name)}</p>
                        <p><strong>Email:</strong> ${escapeHTML(customer.email || "—")}</p>
                        <p><strong>Phone:</strong> ${escapeHTML(customer.phone || "—")}</p>
                        <p><strong>Registered:</strong> ${escapeHTML(customer.registered_date || "—")}</p>
                        <p><strong>Account Status:</strong> ${statusLabel}</p>
                    </div>
                </td>
            `;

            tableBody.appendChild(detailRow);
        });
    }

    // SAFE HTML TEXT
    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[char]);
    }

    // TABLE ACTIONS
    tableBody.addEventListener("click", async function (event) {

        const button = event.target.closest("[data-action]");
        if (!button) return;

        const row = button.closest("tr[data-id]");
        if (!row) return;

        const customer = customers.find(
            c => String(c.id) === row.dataset.id
        );

        if (!customer) return;

        const detailRow = row.nextElementSibling;

        if (button.dataset.action === "details") {

            detailRow.hidden = !detailRow.hidden;

            button.textContent = detailRow.hidden
                ? "View Details"
                : "Hide Details";

            return;
        }

        if (button.dataset.action === "toggle") {

            const newStatus = !customer.is_active;

            const actionText = newStatus ? "activate" : "deactivate";

            const confirmed = confirm(
                `Are you sure you want to ${actionText} ${customer.name}'s account?`
            );

            if (!confirmed) return;

            button.disabled = true;

            try {

                const response = await fetch(
                    `/store/admin/customers/${customer.id}/status/`,
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                            "X-CSRFToken": getCSRFToken()
                        },
                        body: JSON.stringify({
                            is_active: newStatus
                        })
                    }
                );

                const data = await response.json();

                if (!response.ok || !data.success) {
                    throw new Error(data.message || "Status update failed.");
                }

                customer.is_active = data.is_active;

                renderCustomers();
                updateStatistics();

            } catch (error) {

                console.error("Customer status error:", error);
                alert(error.message || "Unable to update customer status.");

            } finally {
                button.disabled = false;
            }
        }
    });

    // SEARCH AND FILTER
    searchInput.addEventListener("input", renderCustomers);
    statusFilter.addEventListener("change", renderCustomers);

    // INITIAL LOAD
    loadCustomers();

});
