
document.addEventListener("DOMContentLoaded", function () {

    const API_URL = "/store/admin/complaints/";

    const tableBody = document.getElementById("complaintTableBody");
    const totalComplaints = document.getElementById("totalComplaints");
    const pendingComplaints = document.getElementById("pendingComplaints");
    const underReviewComplaints = document.getElementById("underReviewComplaints");
    const resolvedComplaints = document.getElementById("resolvedComplaints");

    const searchInput = document.getElementById("complaintSearch");
    const typeFilter = document.getElementById("complaintTypeFilter");
    const statusFilter = document.getElementById("complaintStatusFilter");
    const emptyMessage = document.getElementById("complaintEmptyMessage");

    let complaints = [];

    function getCSRFToken() {
        const cookie = document.cookie
            .split("; ")
            .find(row => row.startsWith("csrftoken="));

        return cookie ? cookie.split("=")[1] : "";
    }

    async function loadComplaints() {
        try {
            const response = await fetch(API_URL);
            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Unable to load complaints.");
            }

            complaints = data.complaints || [];

            totalComplaints.textContent = data.total_complaints;
            pendingComplaints.textContent = data.pending_complaints;
            underReviewComplaints.textContent = data.under_review_complaints;
            resolvedComplaints.textContent = data.resolved_complaints;

            renderComplaints();

        } catch (error) {
            console.error("Complaint loading error:", error);
            alert("Unable to load complaints. Please try again.");
        }
    }

    function renderComplaints() {

        tableBody.innerHTML = "";

        const searchText = searchInput.value.toLowerCase();
        const selectedType = typeFilter.value;
        const selectedStatus = statusFilter.value;

        const filteredComplaints = complaints.filter(complaint => {

            const matchesSearch =
                String(complaint.id).includes(searchText) ||
                complaint.reported_by.toLowerCase().includes(searchText) ||
                complaint.subject.toLowerCase().includes(searchText) ||
                complaint.type.toLowerCase().includes(searchText);

            const matchesType =
                selectedType === "all" ||
                complaint.type === selectedType;

            const matchesStatus =
                selectedStatus === "all" ||
                complaint.status === selectedStatus;

            return matchesSearch && matchesType && matchesStatus;
        });

        if (filteredComplaints.length === 0) {
            emptyMessage.style.display = "block";
            return;
        }

        emptyMessage.style.display = "none";

        filteredComplaints.forEach(complaint => {

            const row = document.createElement("tr");

            const statusClass = complaint.status
                .toLowerCase()
                .replace(/\s+/g, "-");

            row.innerHTML = `
                <td>#CMP-${complaint.id}</td>
                <td></td>
                <td></td>
                <td></td>
                <td>${complaint.date}</td>
                <td>
                    <span class="status-badge ${statusClass}">
                        ${complaint.status}
                    </span>
                </td>
                <td>
                    <button class="view-complaint-btn" type="button">
                        View
                    </button>

                    <select class="complaint-status-select">
                        <option value="Pending">Pending</option>
                        <option value="Under Review">Under Review</option>
                        <option value="Resolved">Resolved</option>
                    </select>
                </td>
            `;

            row.children[1].textContent = complaint.reported_by;
            row.children[2].textContent = complaint.subject;
            row.children[3].textContent = complaint.type;

            const statusSelect = row.querySelector(".complaint-status-select");
            statusSelect.value = complaint.status;

            row.querySelector(".view-complaint-btn").addEventListener("click", function () {
                alert(
                    "Complaint: #CMP-" + complaint.id +
                    "\n\nReported By: " + complaint.reported_by +
                    "\nSubject: " + complaint.subject +
                    "\nType: " + complaint.type +
                    "\nOrder: " + (complaint.order_number || "Not linked") +
                    "\n\nDescription:\n" + complaint.description +
                    "\n\nAdmin Notes:\n" + (complaint.admin_notes || "No notes")
                );
            });

            statusSelect.addEventListener("change", function () {
                updateComplaintStatus(complaint.id, this.value);
            });

            tableBody.appendChild(row);
        });
    }

    async function updateComplaintStatus(complaintId, newStatus) {

        try {
            const response = await fetch(
                `/store/admin/complaints/${complaintId}/status/`,
                {
                    method: "POST",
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
                throw new Error(data.message || "Status update failed.");
            }

            alert("Complaint status updated successfully!");

            await loadComplaints();

        } catch (error) {
            console.error("Complaint update error:", error);
            alert(error.message || "Unable to update complaint status.");
            await loadComplaints();
        }
    }

    searchInput.addEventListener("input", renderComplaints);
    typeFilter.addEventListener("change", renderComplaints);
    statusFilter.addEventListener("change", renderComplaints);

    loadComplaints();

});
