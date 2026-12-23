/* =====================================================
   STARTUPSAKHI — MANAGE COMPLAINTS JS
===================================================== */

document.addEventListener("DOMContentLoaded", function () {

    const tableBody = document.getElementById("complaintTableBody");
    const searchInput = document.getElementById("complaintSearch");
    const typeFilter = document.getElementById("complaintTypeFilter");
    const statusFilter = document.getElementById("complaintStatusFilter");
    const emptyMessage = document.getElementById("complaintEmptyMessage");

    const totalElement = document.getElementById("totalComplaints");
    const pendingElement = document.getElementById("pendingComplaints");
    const reviewElement = document.getElementById("underReviewComplaints");
    const resolvedElement = document.getElementById("resolvedComplaints");

    if (!tableBody) return;

    /* -----------------------------------------
       COMPLAINT DATA
    ----------------------------------------- */

    let complaints = [
        {
            id: "CP1001",
            customer: "Riya Sharma",
            subject: "Order not delivered",
            type: "Order Issue",
            date: "18 Dec 2026",
            description: "The customer has not received the order even though the expected delivery date has passed.",
            status: "Pending"
        },
        {
            id: "CP1002",
            customer: "Ananya Patil",
            subject: "Payment deducted twice",
            type: "Payment Issue",
            date: "17 Dec 2026",
            description: "The customer reports that the payment was deducted twice for a single order.",
            status: "Under Review"
        },
        {
            id: "CP1003",
            customer: "Meera Joshi",
            subject: "Damaged product received",
            type: "Product Quality",
            date: "16 Dec 2026",
            description: "The customer received a damaged product and requested assistance.",
            status: "Resolved"
        },
        {
            id: "CP1004",
            customer: "Priya Mehta",
            subject: "Seller not responding",
            type: "Seller Behaviour",
            date: "15 Dec 2026",
            description: "The seller has not responded to the customer's messages regarding an order.",
            status: "Pending"
        },
        {
            id: "CP1005",
            customer: "Sneha Kulkarni",
            subject: "Wrong item delivered",
            type: "Delivery Issue",
            date: "14 Dec 2026",
            description: "The customer received a different item from the one ordered.",
            status: "Under Review"
        },
        {
            id: "CP1006",
            customer: "Kavya Deshmukh",
            subject: "Refund not received",
            type: "Payment Issue",
            date: "13 Dec 2026",
            description: "The customer is waiting for a refund after cancelling an order.",
            status: "Resolved"
        },
        {
            id: "CP1007",
            customer: "Neha Patil",
            subject: "Product quality concern",
            type: "Product Quality",
            date: "12 Dec 2026",
            description: "The customer is dissatisfied with the quality of the received product.",
            status: "Pending"
        },
        {
            id: "CP1008",
            customer: "Aditi Shah",
            subject: "Delivery delay",
            type: "Delivery Issue",
            date: "11 Dec 2026",
            description: "The order was delivered later than the promised delivery date.",
            status: "Resolved"
        }
    ];

    /* -----------------------------------------
       UPDATE STATISTICS
    ----------------------------------------- */

    function updateStatistics() {

        totalElement.textContent = complaints.length;

        pendingElement.textContent = complaints.filter(
            item => item.status === "Pending"
        ).length;

        reviewElement.textContent = complaints.filter(
            item => item.status === "Under Review"
        ).length;

        resolvedElement.textContent = complaints.filter(
            item => item.status === "Resolved"
        ).length;
    }

    /* -----------------------------------------
       STATUS CLASS
    ----------------------------------------- */

    function getStatusClass(status) {

        if (status === "Pending") return "pending";

        if (status === "Under Review") return "under-review";

        if (status === "Resolved") return "resolved";

        return "";
    }

    /* -----------------------------------------
       RENDER COMPLAINTS
    ----------------------------------------- */

    function renderComplaints() {

        const searchText = searchInput.value.toLowerCase().trim();
        const selectedType = typeFilter.value;
        const selectedStatus = statusFilter.value;

        tableBody.innerHTML = "";

        const filteredComplaints = complaints.filter(item => {

            const matchesSearch =
                item.id.toLowerCase().includes(searchText) ||
                item.customer.toLowerCase().includes(searchText) ||
                item.subject.toLowerCase().includes(searchText);

            const matchesType =
                selectedType === "all" ||
                item.type === selectedType;

            const matchesStatus =
                selectedStatus === "all" ||
                item.status === selectedStatus;

            return matchesSearch && matchesType && matchesStatus;
        });

        emptyMessage.style.display =
            filteredComplaints.length === 0 ? "block" : "none";

        filteredComplaints.forEach(item => {

            const row = document.createElement("tr");

            let buttons = `
                <button class="view-complaint-btn"
                    data-action="view" data-id="${item.id}">
                    View
                </button>
            `;

            if (item.status === "Pending") {
                buttons += `
                    <button class="review-complaint-btn"
                        data-action="review" data-id="${item.id}">
                        Review
                    </button>
                `;
            }

            if (item.status === "Under Review") {
                buttons += `
                    <button class="resolve-complaint-btn"
                        data-action="resolve" data-id="${item.id}">
                        Resolve
                    </button>
                `;
            }

            if (item.status === "Resolved") {
                buttons += `
                    <button class="reopen-complaint-btn"
                        data-action="reopen" data-id="${item.id}">
                        Reopen
                    </button>
                `;
            }

            buttons += `
                <button class="delete-complaint-btn"
                    data-action="delete" data-id="${item.id}">
                    Delete
                </button>
            `;

            row.innerHTML = `
                <td>#${item.id}</td>
                <td>${item.customer}</td>
                <td>${item.subject}</td>
                <td>${item.type}</td>
                <td>${item.date}</td>
                <td>
                    <span class="complaint-status ${getStatusClass(item.status)}">
                        ${item.status}
                    </span>
                </td>
                <td class="complaint-actions">
                    ${buttons}
                </td>
            `;

            tableBody.appendChild(row);
        });

        updateStatistics();
    }

    /* -----------------------------------------
       BUTTON ACTIONS
    ----------------------------------------- */

    tableBody.addEventListener("click", function (event) {

        const button = event.target.closest("button[data-action]");

        if (!button) return;

        const id = button.dataset.id;
        const action = button.dataset.action;

        const complaint = complaints.find(
            item => item.id === id
        );

        if (!complaint) return;

        // VIEW DETAILS
        if (action === "view") {

            alert(
                "COMPLAINT DETAILS\n\n" +
                "Complaint ID: #" + complaint.id + "\n" +
                "Reported By: " + complaint.customer + "\n" +
                "Subject: " + complaint.subject + "\n" +
                "Type: " + complaint.type + "\n" +
                "Date: " + complaint.date + "\n" +
                "Description: " + complaint.description + "\n" +
                "Status: " + complaint.status
            );
        }

        // START REVIEW
        else if (action === "review") {

            if (confirm("Move this complaint to Under Review?")) {
                complaint.status = "Under Review";
                renderComplaints();
            }
        }

        // RESOLVE
        else if (action === "resolve") {

            if (confirm("Mark this complaint as Resolved?")) {
                complaint.status = "Resolved";
                renderComplaints();
            }
        }

        // REOPEN
        else if (action === "reopen") {

            if (confirm("Reopen this complaint?")) {
                complaint.status = "Pending";
                renderComplaints();
            }
        }

        // DELETE
        else if (action === "delete") {

            if (confirm("Are you sure you want to delete this complaint?")) {

                complaints = complaints.filter(
                    item => item.id !== id
                );

                renderComplaints();
            }
        }

    });

    /* -----------------------------------------
       SEARCH AND FILTER EVENTS
    ----------------------------------------- */

    searchInput.addEventListener("input", renderComplaints);
    typeFilter.addEventListener("change", renderComplaints);
    statusFilter.addEventListener("change", renderComplaints);

    /* -----------------------------------------
       INITIAL LOAD
    ----------------------------------------- */

    renderComplaints();

});