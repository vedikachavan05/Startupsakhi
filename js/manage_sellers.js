/* =====================================================
   STARTUPSAKHI — MANAGE SELLERS JS
   DJANGO BACKEND INTEGRATION
===================================================== */

document.addEventListener("DOMContentLoaded", function () {

    const API_URL = "/store/admin/sellers/";

    const tableBody = document.getElementById("sellerTableBody");
    const searchInput = document.getElementById("sellerSearch");
    const statusFilter = document.getElementById("sellerStatusFilter");

    const totalSellers = document.getElementById("totalSellers");
    const pendingSellers = document.getElementById("pendingSellers");
    const approvedSellers = document.getElementById("approvedSellers");
    const applicationCount = document.getElementById("applicationCount");
    const emptyMessage = document.getElementById("sellerEmptyMessage");

    if (!tableBody) return;

    let sellers = [];

    /* CSRF TOKEN */

    function getCookie(name) {
        let cookieValue = null;

        if (document.cookie) {
            document.cookie.split(";").forEach(cookie => {
                cookie = cookie.trim();

                if (cookie.startsWith(name + "=")) {
                    cookieValue = decodeURIComponent(
                        cookie.substring(name.length + 1)
                    );
                }
            });
        }

        return cookieValue;
    }

    /* ESCAPE HTML */

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[char]);
    }

    /* LOAD SELLERS */

    async function loadSellers() {

        try {
            const response = await fetch(API_URL, {
                method: "GET",
                credentials: "same-origin"
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Unable to load sellers.");
            }

            sellers = data.sellers || [];

            totalSellers.textContent =
                String(data.total_sellers || 0).padStart(2, "0");

            pendingSellers.textContent =
                String(data.pending_sellers || 0).padStart(2, "0");

            approvedSellers.textContent =
                String(data.approved_sellers || 0).padStart(2, "0");

            applicationCount.textContent =
                String(data.pending_sellers || 0).padStart(2, "0") +
                " Pending";

            renderSellers();

        } catch (error) {
            console.error("Seller loading error:", error);
            tableBody.innerHTML = `
                <tr>
                    <td colspan="6">Unable to load seller applications.</td>
                </tr>
            `;
        }
    }

    /* RENDER SELLERS */

    function renderSellers() {

        const searchText = searchInput.value.trim().toLowerCase();
        const selectedStatus = statusFilter.value;

        const filteredSellers = sellers.filter(seller => {

            const sellerText = [
                seller.seller_name,
                seller.business_name,
                seller.email,
                seller.phone
            ].join(" ").toLowerCase();

            const matchesSearch = sellerText.includes(searchText);

            const matchesStatus =
                selectedStatus === "all" ||
                seller.status === selectedStatus;

            return matchesSearch && matchesStatus;
        });

        if (filteredSellers.length === 0) {
            tableBody.innerHTML = "";
            emptyMessage.hidden = false;
            return;
        }

        emptyMessage.hidden = true;

        tableBody.innerHTML = filteredSellers.map(seller => {

            const statusClass = seller.status;

            let actionButtons = "";

            if (seller.status === "pending") {
                actionButtons = `
                    <button class="seller-btn accept-btn"
                            data-action="accept">
                        Accept
                    </button>

                    <button class="seller-btn reject-btn"
                            data-action="reject">
                        Reject
                    </button>
                `;
            }

            return `
                <tr data-id="${seller.id}"
                    data-status="${escapeHTML(seller.status)}">

                    <td>
                        <div class="seller-person">
                            <span>${escapeHTML(seller.seller_name)}</span>
                        </div>
                    </td>

                    <td>${escapeHTML(seller.business_name)}</td>

                    <td>${escapeHTML(seller.email)}</td>

                    <td>${escapeHTML(seller.joined_date)}</td>

                    <td>
                        <span class="seller-status ${statusClass}">
                            ${escapeHTML(
                                seller.status.charAt(0).toUpperCase() +
                                seller.status.slice(1)
                            )}
                        </span>
                    </td>

                    <td class="seller-actions">
                        ${actionButtons}

                        <button class="seller-btn details-btn"
                                data-action="details">
                            View Details
                        </button>
                    </td>

                </tr>

                <tr class="seller-detail-row" hidden>
                    <td colspan="6">
                        <div class="seller-detail-content">
                            <p><strong>Seller:</strong>
                                ${escapeHTML(seller.seller_name)}</p>

                            <p><strong>Business:</strong>
                                ${escapeHTML(seller.business_name)}</p>

                            <p><strong>Email:</strong>
                                ${escapeHTML(seller.email)}</p>

                            <p><strong>Phone:</strong>
                                ${escapeHTML(seller.phone || "Not provided")}</p>

                            <p><strong>Application Date:</strong>
                                ${escapeHTML(seller.joined_date)}</p>

                            <p><strong>Status:</strong>
                                ${escapeHTML(seller.status)}</p>
                        </div>
                    </td>
                </tr>
            `;
        }).join("");
    }

    /* ACCEPT / REJECT / DETAILS */

    tableBody.addEventListener("click", async function (event) {

        const button = event.target.closest("[data-action]");

        if (!button) return;

        const action = button.dataset.action;
        const row = button.closest("tr[data-id]");

        if (!row) return;

        const sellerId = row.dataset.id;
        const seller = sellers.find(
            item => String(item.id) === String(sellerId)
        );

        if (!seller) return;

        const detailRow = row.nextElementSibling;

        /* VIEW DETAILS */

        if (action === "details") {

            detailRow.hidden = !detailRow.hidden;

            button.textContent = detailRow.hidden
                ? "View Details"
                : "Hide Details";

            return;
        }

        /* APPROVE / REJECT */

        if (action === "accept" || action === "reject") {

            const newStatus =
                action === "accept" ? "approved" : "rejected";

            const message =
                action === "accept"
                    ? `Are you sure you want to approve ${seller.seller_name}?`
                    : `Are you sure you want to reject ${seller.seller_name}'s application?`;

            if (!confirm(message)) return;

            button.disabled = true;

            try {

                const response = await fetch(
                    `${API_URL}${sellerId}/status/`,
                    {
                        method: "POST",
                        credentials: "same-origin",
                        headers: {
                            "Content-Type": "application/json",
                            "X-CSRFToken": getCookie("csrftoken")
                        },
                        body: JSON.stringify({
                            status: newStatus
                        })
                    }
                );

                const data = await response.json();

                if (!response.ok || !data.success) {
                    throw new Error(
                        data.message || "Unable to update seller status."
                    );
                }

                alert(data.message);

                await loadSellers();

            } catch (error) {

                console.error("Seller status error:", error);
                alert(error.message);

                button.disabled = false;
            }
        }
    });

    /* SEARCH AND FILTER */

    searchInput.addEventListener("input", renderSellers);
    statusFilter.addEventListener("change", renderSellers);

    /* INITIALIZE */

    loadSellers();

});