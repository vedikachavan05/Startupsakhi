
/* =====================================================
   STARTUPSAKHI — MANAGE BUSINESSES JS
   DATABASE CONNECTED VERSION
===================================================== */

document.addEventListener("DOMContentLoaded", function () {

    // =====================================
    // ELEMENTS
    // =====================================

    const businessTableBody = document.getElementById("businessTableBody");
    const businessSearch = document.getElementById("businessSearch");
    const businessStatusFilter = document.getElementById("businessStatusFilter");
    const businessEmptyMessage = document.getElementById("businessEmptyMessage");

    const totalBusinesses = document.getElementById("totalBusinesses");
    const pendingBusinesses = document.getElementById("pendingBusinesses");
    const approvedBusinesses = document.getElementById("approvedBusinesses");

    const BUSINESSES_API = "/store/admin/businesses/";

    let businesses = [];

    if (!businessTableBody) {
        console.error("Business table not found!");
        return;
    }

    // =====================================
    // CSRF TOKEN
    // =====================================

    function getCSRFToken() {
        const cookie = document.cookie
            .split("; ")
            .find(row => row.startsWith("csrftoken="));

        return cookie ? decodeURIComponent(cookie.split("=")[1]) : "";
    }

    // =====================================
    // SAFE HTML
    // =====================================

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[character]);
    }

    // =====================================
    // DISPLAY HELPERS
    // =====================================

    function formatStatus(value) {
        return String(value || "Not specified")
            .replace(/_/g, " ")
            .replace(/\b\w/g, character => character.toUpperCase());
    }

    function formatCompliance(value, type) {

        if (type === "fssai" && value === "na") {
            return "N/A";
        }

        return value === "yes" ? "Registered" :
            value === "no" ? "Not Registered" :
            formatStatus(value);
    }

    function getComplianceClass(value) {
        if (value === "yes") return "registered";
        if (value === "no") return "not-registered";
        return "not-applicable";
    }

    // =====================================
    // UPDATE STATISTICS
    // =====================================

    function updateStatistics() {

        if (totalBusinesses) {
            totalBusinesses.textContent = businesses.length;
        }

        if (pendingBusinesses) {
            pendingBusinesses.textContent =
                businesses.filter(b => b.status === "pending").length;
        }

        if (approvedBusinesses) {
            approvedBusinesses.textContent =
                businesses.filter(b => b.status === "approved").length;
        }

        // Earnings are not stored in BusinessProfile.
        // Do not display the old demo earnings as real data.
        const earningsElement =
            document.getElementById("totalBusinessEarnings");

        if (earningsElement) {
            earningsElement.textContent = "Not available";
        }
    }

    // =====================================
    // BUSINESS ACTIONS
    // =====================================

    function getBusinessActions(status) {

        let actions = "";

        if (status === "pending") {

            actions += `
                <button type="button"
                    class="business-action-btn accept-btn"
                    data-action="accept">
                    Accept
                </button>

                <button type="button"
                    class="business-action-btn reject-btn"
                    data-action="reject">
                    Reject
                </button>
            `;
        }

        actions += `
            <button type="button"
                class="business-action-btn view-btn"
                data-action="view">
                View
            </button>
        `;

        return actions;
    }

    // =====================================
    // RENDER BUSINESSES
    // =====================================

    function renderBusinesses() {

        businessTableBody.innerHTML = "";

        if (businesses.length === 0) {

            businessTableBody.innerHTML = `
                <tr>
                    <td colspan="9" style="text-align:center;padding:25px;">
                        No registered businesses found.
                    </td>
                </tr>
            `;

            updateStatistics();

            if (businessEmptyMessage) {
                businessEmptyMessage.hidden = true;
            }

            return;
        }

        businesses.forEach(business => {

            const row = document.createElement("tr");

            row.dataset.id = business.id;
            row.dataset.status = business.status;
            row.dataset.name = business.business_name;
            row.dataset.owner = business.owner;

            const fssaiText = formatCompliance(
                business.fssai_status, "fssai"
            );

            const gstText = formatCompliance(
                business.gst_status, "gst"
            );

            const statusClass = escapeHTML(business.status);
            const statusLabel = formatStatus(business.status);

            row.innerHTML = `

                <td>
                    <strong class="business-name">
                        ${escapeHTML(business.business_name)}
                    </strong>
                </td>

                <td>${escapeHTML(business.owner)}</td>

                <td>${escapeHTML(business.category)}</td>

                <td>
                    <span class="compliance-status ${getComplianceClass(business.fssai_status)}">
                        ${escapeHTML(fssaiText)}
                    </span>
                </td>

                <td>
                    <span class="compliance-status ${getComplianceClass(business.gst_status)}">
                        ${escapeHTML(gstText)}
                    </span>
                </td>

                <td>Not available</td>

                <td>Not available</td>

                <td>
                    <span class="business-status ${statusClass}">
                        ${escapeHTML(statusLabel)}
                    </span>
                </td>

                <td class="business-actions">
                    ${getBusinessActions(business.status)}
                </td>

            `;

            businessTableBody.appendChild(row);

        });

        updateStatistics();
        filterBusinesses();
    }

    // =====================================
    // LOAD BUSINESSES FROM DATABASE
    // =====================================

    async function loadBusinesses() {

        try {

            businessTableBody.innerHTML = `
                <tr>
                    <td colspan="9" style="text-align:center;padding:25px;">
                        Loading businesses...
                    </td>
                </tr>
            `;

            const response = await fetch(BUSINESSES_API, {
                method: "GET",
                credentials: "same-origin"
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || "Unable to load businesses."
                );
            }

            businesses = data.businesses || [];

            renderBusinesses();

        } catch (error) {

            console.error("Business loading error:", error);

            businessTableBody.innerHTML = `
                <tr>
                    <td colspan="9" style="text-align:center;padding:25px;">
                        Unable to load businesses. Please check your admin login.
                    </td>
                </tr>
            `;
        }
    }

    // =====================================
    // SEARCH AND FILTER
    // =====================================

    function filterBusinesses() {

        const searchText = businessSearch
            ? businessSearch.value.toLowerCase().trim()
            : "";

        const selectedStatus = businessStatusFilter
            ? businessStatusFilter.value
            : "all";

        const rows = businessTableBody.querySelectorAll(
            "tr[data-status]"
        );

        let visibleCount = 0;

        rows.forEach(row => {

            const searchableText = [
                row.dataset.name,
                row.dataset.owner
            ].join(" ").toLowerCase();

            const matchesSearch =
                searchableText.includes(searchText);

            const matchesStatus =
                selectedStatus === "all" ||
                row.dataset.status === selectedStatus;

            const shouldShow = matchesSearch && matchesStatus;

            row.hidden = !shouldShow;

            const detailRow = row.nextElementSibling;

            if (
                detailRow &&
                detailRow.classList.contains("business-detail-row")
            ) {
                detailRow.hidden = !shouldShow;
            }

            if (shouldShow) visibleCount++;
        });

        if (businessEmptyMessage) {
            businessEmptyMessage.hidden = visibleCount !== 0;
        }
    }

    // =====================================
    // CLOSE BUSINESS DETAILS
    // =====================================

    function closeBusinessDetails() {

        businessTableBody
            .querySelectorAll(".business-detail-row")
            .forEach(row => row.remove());
    }

    // =====================================
    // VIEW BUSINESS DETAILS
    // =====================================

    function showBusinessDetails(row) {

        const existingDetail = row.nextElementSibling;

        if (
            existingDetail &&
            existingDetail.classList.contains("business-detail-row")
        ) {
            existingDetail.remove();
            return;
        }

        closeBusinessDetails();

        const business = businesses.find(
            b => String(b.id) === row.dataset.id
        );

        if (!business) return;

        const detailRow = document.createElement("tr");
        detailRow.className = "business-detail-row";

        detailRow.innerHTML = `

            <td colspan="9">

                <div class="business-detail-content">

                    <h3>Business Details</h3>

                    <div class="business-detail-grid">

                        <div>
                            <span>Business Name</span>
                            <strong>${escapeHTML(business.business_name)}</strong>
                        </div>

                        <div>
                            <span>Owner</span>
                            <strong>${escapeHTML(business.owner)}</strong>
                        </div>

                        <div>
                            <span>Category</span>
                            <strong>${escapeHTML(business.category)}</strong>
                        </div>

                        <div>
                            <span>Email</span>
                            <strong>${escapeHTML(business.email)}</strong>
                        </div>

                        <div>
                            <span>Phone</span>
                            <strong>${escapeHTML(business.phone)}</strong>
                        </div>

                        <div>
                            <span>Location</span>
                            <strong>${escapeHTML(business.location)}</strong>
                        </div>

                        <div>
                            <span>Address</span>
                            <strong>${escapeHTML(business.address)}</strong>
                        </div>

                        <div>
                            <span>GST Status</span>
                            <strong>${escapeHTML(formatCompliance(business.gst_status, "gst"))}</strong>
                        </div>

                        <div>
                            <span>FSSAI Status</span>
                            <strong>${escapeHTML(formatCompliance(business.fssai_status, "fssai"))}</strong>
                        </div>

                        <div>
                            <span>Compliance Status</span>
                            <strong>${escapeHTML(formatStatus(business.compliance_status))}</strong>
                        </div>

                        <div>
                            <span>Registration Date</span>
                            <strong>${escapeHTML(business.created_at)}</strong>
                        </div>

                        <div>
                            <span>Business Approval</span>
                            <strong>${escapeHTML(formatStatus(business.status))}</strong>
                        </div>

                    </div>

                </div>

            </td>
        `;

        row.after(detailRow);
    }

    // =====================================
    // APPROVE / REJECT BUSINESS
    // =====================================

    async function updateBusinessStatus(row, newStatus) {

        const businessId = row.dataset.id;
        const businessName = row.dataset.name;

        const confirmed = confirm(
            `Are you sure you want to ${newStatus} "${businessName}"?`
        );

        if (!confirmed) return;

        try {

            const response = await fetch(
                `${BUSINESSES_API}${businessId}/status/`,
                {
                    method: "POST",
                    credentials: "same-origin",
                    headers: {
                        "Content-Type": "application/json",
                        "X-CSRFToken": getCSRFToken()
                    },
                    body: JSON.stringify({
                        status: newStatus
                    })
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || "Business status update failed."
                );
            }

            const business = businesses.find(
                b => String(b.id) === String(businessId)
            );

            if (business) {
                business.status = newStatus;
            }

            closeBusinessDetails();
            renderBusinesses();

            alert(data.message);

        } catch (error) {

            console.error("Business status update error:", error);
            alert(error.message);
        }
    }

    // =====================================
    // BUTTON EVENTS
    // =====================================

    businessTableBody.addEventListener("click", function (event) {

        const button = event.target.closest("[data-action]");

        if (!button) return;

        const row = button.closest("tr[data-status]");

        if (!row) return;

        const action = button.dataset.action;

        if (action === "accept") {
            updateBusinessStatus(row, "approved");
        }

        else if (action === "reject") {
            updateBusinessStatus(row, "rejected");
        }

        else if (action === "view") {
            showBusinessDetails(row);
        }
    });

    // =====================================
    // SEARCH EVENT
    // =====================================

    if (businessSearch) {

        businessSearch.addEventListener("input", function () {
            closeBusinessDetails();
            filterBusinesses();
        });
    }

    // =====================================
    // FILTER EVENT
    // =====================================

    if (businessStatusFilter) {

        businessStatusFilter.addEventListener("change", function () {
            closeBusinessDetails();
            filterBusinesses();
        });
    }

    // =====================================
    // INITIAL LOAD
    // =====================================

    loadBusinesses();

});
