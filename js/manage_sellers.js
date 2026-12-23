
/* =====================================================
   STARTUPSAKHI — MANAGE SELLERS JS
===================================================== */

document.addEventListener("DOMContentLoaded", function () {

    const tableBody = document.getElementById("sellerTableBody");
    const searchInput = document.getElementById("sellerSearch");
    const statusFilter = document.getElementById("sellerStatusFilter");

    const totalSellers = document.getElementById("totalSellers");
    const pendingSellers = document.getElementById("pendingSellers");
    const approvedSellers = document.getElementById("approvedSellers");
    const applicationCount = document.getElementById("applicationCount");
    const emptyMessage = document.getElementById("sellerEmptyMessage");

    if (!tableBody) return;


    /* UPDATE STATISTICS */

    function updateStatistics() {

        const sellerRows = Array.from(
            tableBody.querySelectorAll("tr[data-status]")
        );

        const total = sellerRows.length;

        const pending = sellerRows.filter(
            row => row.dataset.status === "pending"
        ).length;

        const approved = sellerRows.filter(
            row => row.dataset.status === "approved"
        ).length;

        totalSellers.textContent = String(total).padStart(2, "0");
        pendingSellers.textContent = String(pending).padStart(2, "0");
        approvedSellers.textContent = String(approved).padStart(2, "0");

        applicationCount.textContent =
            String(pending).padStart(2, "0") + " Pending";
    }


    /* UPDATE SELLER ACTIONS */

    function updateSellerActions(row) {

        const actionCell = row.querySelector(".seller-actions");
        const status = row.dataset.status;

        if (status === "pending") {

            actionCell.innerHTML = `
                <button class="seller-btn accept-btn" data-action="accept">
                    Accept
                </button>

                <button class="seller-btn reject-btn" data-action="reject">
                    Reject
                </button>

                <button class="seller-btn details-btn" data-action="details">
                    View Details
                </button>
            `;

        } else {

            actionCell.innerHTML = `
                <button class="seller-btn details-btn" data-action="details">
                    View Details
                </button>

                <button class="seller-btn remove-btn" data-action="remove">
                    Remove
                </button>
            `;
        }
    }


    /* ACCEPT / REJECT / REMOVE / DETAILS */

    tableBody.addEventListener("click", function (event) {

        const button = event.target.closest("[data-action]");

        if (!button) return;

        const action = button.dataset.action;
        const row = button.closest("tr[data-status]");

        if (!row) return;

        const detailRow = row.nextElementSibling;
        const sellerName =
            row.querySelector(".seller-person span").textContent;


        // VIEW DETAILS

        if (action === "details") {

            if (detailRow && detailRow.classList.contains("seller-detail-row")) {
                detailRow.hidden = !detailRow.hidden;

                button.textContent = detailRow.hidden
                    ? "View Details"
                    : "Hide Details";
            }

            return;
        }


        // ACCEPT SELLER

        if (action === "accept") {

            const confirmed = confirm(
                `Are you sure you want to approve ${sellerName}?`
            );

            if (!confirmed) return;

            row.dataset.status = "approved";

            row.querySelector(".seller-status").textContent = "Approved";
            row.querySelector(".seller-status").className =
                "seller-status approved";

            updateSellerActions(row);
        }


        // REJECT SELLER

        else if (action === "reject") {

            const confirmed = confirm(
                `Are you sure you want to reject ${sellerName}'s application?`
            );

            if (!confirmed) return;

            row.dataset.status = "rejected";

            row.querySelector(".seller-status").textContent = "Rejected";
            row.querySelector(".seller-status").className =
                "seller-status rejected";

            updateSellerActions(row);
        }


        // REMOVE SELLER

        else if (action === "remove") {

            const confirmed = confirm(
                `Are you sure you want to remove ${sellerName}?`
            );

            if (!confirmed) return;

            if (detailRow && detailRow.classList.contains("seller-detail-row")) {
                detailRow.remove();
            }

            row.remove();
        }


        updateStatistics();
        filterSellers();

    });


    /* SEARCH AND FILTER */

    function filterSellers() {

        const searchText = searchInput.value.trim().toLowerCase();
        const selectedStatus = statusFilter.value;

        const sellerRows = Array.from(
            tableBody.querySelectorAll("tr[data-status]")
        );

        let visibleCount = 0;

        sellerRows.forEach(row => {

            const detailRow = row.nextElementSibling;

            const sellerText = row.textContent.toLowerCase();

            const matchesSearch = sellerText.includes(searchText);

            const matchesStatus =
                selectedStatus === "all" ||
                row.dataset.status === selectedStatus;

            const visible = matchesSearch && matchesStatus;

            row.hidden = !visible;

            if (detailRow && detailRow.classList.contains("seller-detail-row")) {
                detailRow.hidden = true;
            }

            visible ? visibleCount++ : null;

        });

        emptyMessage.hidden = visibleCount !== 0;
    }


    searchInput.addEventListener("input", filterSellers);
    statusFilter.addEventListener("change", filterSellers);


    /* INITIALIZE */

    updateStatistics();
    filterSellers();

});
