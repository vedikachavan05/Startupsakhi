/* =====================================================
   STARTUPSAKHI — MANAGE CUSTOMERS JS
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

    function updateStatistics() {

        const rows = Array.from(
            tableBody.querySelectorAll("tr[data-status]")
        );

        const total = rows.length;

        const pending = rows.filter(
            row => row.dataset.status === "pending"
        ).length;

        const approved = rows.filter(
            row => row.dataset.status === "approved"
        ).length;

        totalCustomers.textContent = String(total).padStart(2, "0");
        pendingCustomers.textContent = String(pending).padStart(2, "0");
        approvedCustomers.textContent = String(approved).padStart(2, "0");

        applicationCount.textContent =
            String(pending).padStart(2, "0") + " Pending";
    }

    function updateCustomerActions(row) {

        const actionCell = row.querySelector(".customer-actions");
        const status = row.dataset.status;

        if (status === "pending") {

            actionCell.innerHTML = `
                <button class="customer-btn accept-btn" data-action="accept">Accept</button>
                <button class="customer-btn reject-btn" data-action="reject">Reject</button>
                <button class="customer-btn details-btn" data-action="details">View Details</button>
            `;

        } else {

            actionCell.innerHTML = `
                <button class="customer-btn details-btn" data-action="details">View Details</button>
                <button class="customer-btn remove-btn" data-action="remove">Remove</button>
            `;
        }
    }

    function filterCustomers() {

        const searchText = searchInput.value.trim().toLowerCase();
        const selectedStatus = statusFilter.value;

        const rows = Array.from(
            tableBody.querySelectorAll("tr[data-status]")
        );

        let visibleCount = 0;

        rows.forEach(row => {

            const detailRow = row.nextElementSibling;

            const matchesSearch =
                row.textContent.toLowerCase().includes(searchText);

            const matchesStatus =
                selectedStatus === "all" ||
                row.dataset.status === selectedStatus;

            const visible = matchesSearch && matchesStatus;

            row.hidden = !visible;

            if (detailRow && detailRow.classList.contains("customer-detail-row")) {
                detailRow.hidden = true;
            }

            if (visible) visibleCount++;
        });

        emptyMessage.hidden = visibleCount !== 0;
    }

    tableBody.addEventListener("click", function (event) {

        const button = event.target.closest("[data-action]");

        if (!button) return;

        const action = button.dataset.action;
        const row = button.closest("tr[data-status]");

        if (!row) return;

        const detailRow = row.nextElementSibling;
        const customerName =
            row.querySelector(".customer-person span").textContent;

        if (action === "details") {

            if (detailRow && detailRow.classList.contains("customer-detail-row")) {

                detailRow.hidden = !detailRow.hidden;

                button.textContent = detailRow.hidden
                    ? "View Details"
                    : "Hide Details";
            }

            return;
        }

        if (action === "accept") {

            const confirmed = confirm(
                `Are you sure you want to approve ${customerName}?`
            );

            if (!confirmed) return;

            row.dataset.status = "approved";

            const status = row.querySelector(".customer-status");

            status.textContent = "Approved";
            status.className = "customer-status approved";

            updateCustomerActions(row);
        }

        else if (action === "reject") {

            const confirmed = confirm(
                `Are you sure you want to reject ${customerName}'s registration?`
            );

            if (!confirmed) return;

            row.dataset.status = "rejected";

            const status = row.querySelector(".customer-status");

            status.textContent = "Rejected";
            status.className = "customer-status rejected";

            updateCustomerActions(row);
        }

        else if (action === "remove") {

            const confirmed = confirm(
                `Are you sure you want to remove ${customerName}?`
            );

            if (!confirmed) return;

            if (detailRow && detailRow.classList.contains("customer-detail-row")) {
                detailRow.remove();
            }

            row.remove();
        }

        updateStatistics();
        filterCustomers();

    });

    searchInput.addEventListener("input", filterCustomers);
    statusFilter.addEventListener("change", filterCustomers);

    updateStatistics();
    filterCustomers();

});