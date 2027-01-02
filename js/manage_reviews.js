
document.addEventListener("DOMContentLoaded", function () {

    const API = "/store/admin/reviews/";

    const tableBody = document.getElementById("reviewTableBody");
    const totalReviews = document.getElementById("totalReviews");
    const averageRating = document.getElementById("averageRating");
    const positiveReviews = document.getElementById("positiveReviews");
    const flaggedReviews = document.getElementById("flaggedReviews");

    const searchInput = document.getElementById("reviewSearch");
    const ratingFilter = document.getElementById("reviewRatingFilter");
    const statusFilter = document.getElementById("reviewStatusFilter");
    const emptyMessage = document.getElementById("reviewEmptyMessage");

    let reviews = [];

    // CSRF TOKEN
    function getCSRFToken() {
        const cookie = document.cookie
            .split("; ")
            .find(row => row.startsWith("csrftoken="));

        return cookie ? cookie.split("=")[1] : "";
    }

    // LOAD REVIEWS
    async function loadReviews() {
        try {
            const response = await fetch(API, {
                credentials: "same-origin"
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Unable to load reviews.");
            }

            reviews = data.reviews || [];

            totalReviews.textContent = data.total_reviews;
            averageRating.textContent = data.average_rating;
            positiveReviews.textContent = data.positive_reviews;
            flaggedReviews.textContent = data.flagged_reviews;

            renderReviews();

        } catch (error) {
            console.error("Reviews error:", error);
            tableBody.innerHTML = "";
            emptyMessage.hidden = false;
            emptyMessage.textContent = error.message;
        }
    }

    // CREATE TABLE CELL
    function createCell(value, className = "") {
        const td = document.createElement("td");
        td.textContent = value;

        if (className) td.className = className;

        return td;
    }

    // RENDER REVIEWS
    function renderReviews() {

        tableBody.innerHTML = "";

        const search = searchInput.value.toLowerCase();
        const rating = ratingFilter.value;
        const status = statusFilter.value;

        const filteredReviews = reviews.filter(review => {

            const matchesSearch =
                review.customer.toLowerCase().includes(search) ||
                review.product.toLowerCase().includes(search) ||
                review.comment.toLowerCase().includes(search);

            const matchesRating =
                rating === "all" ||
                String(review.rating) === rating;

            const matchesStatus =
                status === "all" ||
                review.status === status;

            return matchesSearch && matchesRating && matchesStatus;
        });

        filteredReviews.forEach(review => {

            const row = document.createElement("tr");

            row.appendChild(createCell("#RV" + review.id));
            row.appendChild(createCell(review.customer));
            row.appendChild(createCell(review.product));

            const ratingCell = createCell(
                "★".repeat(review.rating) +
                "☆".repeat(5 - review.rating)
            );

            ratingCell.dataset.rating = review.rating;
            row.appendChild(ratingCell);

            row.appendChild(createCell(review.comment));
            row.appendChild(createCell(review.date));

            const statusCell = document.createElement("td");
            const statusBadge = document.createElement("span");

            statusBadge.className = "review-status " + review.status;
            statusBadge.textContent =
                review.status.charAt(0).toUpperCase() +
                review.status.slice(1);

            statusCell.appendChild(statusBadge);
            row.appendChild(statusCell);

            // ACTIONS
            const actionCell = document.createElement("td");
            actionCell.className = "review-actions";

            const visibilityButton = document.createElement("button");

            visibilityButton.type = "button";
            visibilityButton.textContent =
                review.is_visible ? "Hide" : "Show";

            visibilityButton.className = "review-action-btn";
            visibilityButton.dataset.id = review.id;
            visibilityButton.dataset.action =
                review.is_visible ? "hide" : "show";

            const flagButton = document.createElement("button");

            flagButton.type = "button";
            flagButton.textContent =
                review.is_flagged ? "Unflag" : "Flag";

            flagButton.className = "review-action-btn";
            flagButton.dataset.id = review.id;
            flagButton.dataset.action =
                review.is_flagged ? "unflag" : "flag";

            actionCell.appendChild(visibilityButton);
            actionCell.appendChild(flagButton);

            row.appendChild(actionCell);
            tableBody.appendChild(row);
        });

        emptyMessage.hidden = filteredReviews.length !== 0;
    }

    // UPDATE REVIEW STATUS
    tableBody.addEventListener("click", async function (event) {

        const button = event.target.closest("button[data-action]");

        if (!button) return;

        const reviewId = button.dataset.id;
        const action = button.dataset.action;

        button.disabled = true;

        try {
            const response = await fetch(
                API + reviewId + "/status/",
                {
                    method: "POST",
                    credentials: "same-origin",
                    headers: {
                        "Content-Type": "application/json",
                        "X-CSRFToken": getCSRFToken()
                    },
                    body: JSON.stringify({ action: action })
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Unable to update review.");
            }

            await loadReviews();

        } catch (error) {
            console.error("Review update error:", error);
            alert(error.message);
            button.disabled = false;
        }
    });

    // SEARCH AND FILTERS
    searchInput.addEventListener("input", renderReviews);
    ratingFilter.addEventListener("change", renderReviews);
    statusFilter.addEventListener("change", renderReviews);

    // INITIAL LOAD
    loadReviews();

});
