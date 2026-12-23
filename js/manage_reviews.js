/* =====================================================
   STARTUPSAKHI — MANAGE REVIEWS JS
===================================================== */

document.addEventListener("DOMContentLoaded", function () {

    const reviewTableBody = document.getElementById("reviewTableBody");
    const reviewSearch = document.getElementById("reviewSearch");
    const reviewRatingFilter = document.getElementById("reviewRatingFilter");
    const reviewStatusFilter = document.getElementById("reviewStatusFilter");
    const reviewEmptyMessage = document.getElementById("reviewEmptyMessage");

    const totalReviews = document.getElementById("totalReviews");
    const averageRating = document.getElementById("averageRating");
    const positiveReviews = document.getElementById("positiveReviews");
    const flaggedReviews = document.getElementById("flaggedReviews");

    if (!reviewTableBody) return;

    /* -----------------------------------------
       REVIEW DATA
    ----------------------------------------- */

    let reviews = [
        {
            id: "RV1001",
            customer: "Ananya Sharma",
            product: "Handmade Necklace",
            rating: 5,
            comment: "Beautiful design and excellent quality. Loved it!",
            date: "18 Dec 2026",
            status: "visible"
        },
        {
            id: "RV1002",
            customer: "Priya Mehta",
            product: "Traditional Kurti",
            rating: 4,
            comment: "Good fabric and very comfortable to wear.",
            date: "17 Dec 2026",
            status: "visible"
        },
        {
            id: "RV1003",
            customer: "Riya Patel",
            product: "Decorative Candle",
            rating: 5,
            comment: "Lovely product and beautiful packaging.",
            date: "16 Dec 2026",
            status: "visible"
        },
        {
            id: "RV1004",
            customer: "Meera Joshi",
            product: "Homemade Cookies",
            rating: 3,
            comment: "Good taste but delivery was delayed.",
            date: "16 Dec 2026",
            status: "visible"
        },
        {
            id: "RV1005",
            customer: "Sneha Kulkarni",
            product: "Handmade Earrings",
            rating: 5,
            comment: "Very pretty and affordable. Highly recommended!",
            date: "15 Dec 2026",
            status: "visible"
        },
        {
            id: "RV1006",
            customer: "Kavya Deshmukh",
            product: "Embroidered Dupatta",
            rating: 4,
            comment: "Beautiful embroidery and good quality.",
            date: "14 Dec 2026",
            status: "visible"
        },
        {
            id: "RV1007",
            customer: "Neha Patil",
            product: "Decorative Wall Art",
            rating: 2,
            comment: "The product looked different from the pictures.",
            date: "13 Dec 2026",
            status: "flagged"
        },
        {
            id: "RV1008",
            customer: "Aditi Shah",
            product: "Gift Hamper",
            rating: 3,
            comment: "Decent product but packaging could be improved.",
            date: "12 Dec 2026",
            status: "hidden"
        }
    ];

    /* -----------------------------------------
       UPDATE STATISTICS
    ----------------------------------------- */

    function updateStatistics() {

        const total = reviews.length;

        const average = total
            ? reviews.reduce((sum, review) => sum + review.rating, 0) / total
            : 0;

        const positive = reviews.filter(
            review => review.rating >= 4
        ).length;

        const flagged = reviews.filter(
            review => review.status === "flagged"
        ).length;

        totalReviews.textContent = total;
        averageRating.textContent = average.toFixed(1);
        positiveReviews.textContent = positive;
        flaggedReviews.textContent = flagged;
    }

    /* -----------------------------------------
       RENDER REVIEWS
    ----------------------------------------- */

    function renderReviews() {

        const searchText = reviewSearch.value.toLowerCase().trim();
        const selectedRating = reviewRatingFilter.value;
        const selectedStatus = reviewStatusFilter.value;

        reviewTableBody.innerHTML = "";

        const filteredReviews = reviews.filter(review => {

            const matchesSearch =
                review.id.toLowerCase().includes(searchText) ||
                review.customer.toLowerCase().includes(searchText) ||
                review.product.toLowerCase().includes(searchText) ||
                review.comment.toLowerCase().includes(searchText);

            const matchesRating =
                selectedRating === "all" ||
                review.rating === Number(selectedRating);

            const matchesStatus =
                selectedStatus === "all" ||
                review.status === selectedStatus;

            return matchesSearch && matchesRating && matchesStatus;
        });

        if (filteredReviews.length === 0) {
            reviewEmptyMessage.style.display = "block";
        } else {
            reviewEmptyMessage.style.display = "none";
        }

        filteredReviews.forEach(review => {

            const row = document.createElement("tr");

            const stars = "★".repeat(review.rating) +
                          "☆".repeat(5 - review.rating);

            let statusLabel = review.status.charAt(0).toUpperCase() +
                              review.status.slice(1);

            let actionButtons = `
                <button class="view-review-btn" data-action="view" data-id="${review.id}">
                    View
                </button>
            `;

            if (review.status === "visible") {
                actionButtons += `
                    <button class="hide-review-btn" data-action="hide" data-id="${review.id}">
                        Hide
                    </button>
                    <button class="flag-review-btn" data-action="flag" data-id="${review.id}">
                        Flag
                    </button>
                `;
            }

            if (review.status === "hidden") {
                actionButtons += `
                    <button class="show-review-btn" data-action="show" data-id="${review.id}">
                        Show
                    </button>
                `;
            }

            if (review.status === "flagged") {
                actionButtons += `
                    <button class="show-review-btn" data-action="show" data-id="${review.id}">
                        Approve
                    </button>
                    <button class="hide-review-btn" data-action="hide" data-id="${review.id}">
                        Hide
                    </button>
                `;
            }

            actionButtons += `
                <button class="delete-review-btn" data-action="delete" data-id="${review.id}">
                    Delete
                </button>
            `;

            row.innerHTML = `
                <td>#${review.id}</td>
                <td>${review.customer}</td>
                <td>${review.product}</td>
                <td>
                    <span class="review-rating">${stars}</span>
                    <span class="review-rating-number">${review.rating}/5</span>
                </td>
                <td>${review.comment}</td>
                <td>${review.date}</td>
                <td>
                    <span class="review-status ${review.status}">
                        ${statusLabel}
                    </span>
                </td>
                <td class="review-actions">
                    ${actionButtons}
                </td>
            `;

            reviewTableBody.appendChild(row);
        });

        updateStatistics();
    }

    /* -----------------------------------------
       REVIEW ACTIONS
    ----------------------------------------- */

    reviewTableBody.addEventListener("click", function (event) {

        const button = event.target.closest("button[data-action]");

        if (!button) return;

        const reviewId = button.dataset.id;
        const action = button.dataset.action;

        const review = reviews.find(item => item.id === reviewId);

        if (!review) return;

        if (action === "view") {

            alert(
                "Review Details\n\n" +
                "Review ID: " + review.id + "\n" +
                "Customer: " + review.customer + "\n" +
                "Product: " + review.product + "\n" +
                "Rating: " + review.rating + "/5\n" +
                "Review: " + review.comment + "\n" +
                "Date: " + review.date + "\n" +
                "Status: " + review.status
            );

        }

        else if (action === "hide") {

            if (confirm("Are you sure you want to hide this review?")) {
                review.status = "hidden";
                renderReviews();
            }

        }

        else if (action === "show") {

            if (confirm("Do you want to make this review visible?")) {
                review.status = "visible";
                renderReviews();
            }

        }

        else if (action === "flag") {

            if (confirm("Do you want to flag this review for further checking?")) {
                review.status = "flagged";
                renderReviews();
            }

        }

        else if (action === "delete") {

            if (confirm("Are you sure you want to permanently delete this review?")) {
                reviews = reviews.filter(item => item.id !== reviewId);
                renderReviews();
            }

        }

    });

    /* -----------------------------------------
       SEARCH AND FILTERS
    ----------------------------------------- */

    reviewSearch.addEventListener("input", renderReviews);
    reviewRatingFilter.addEventListener("change", renderReviews);
    reviewStatusFilter.addEventListener("change", renderReviews);

    /* -----------------------------------------
       INITIAL LOAD
    ----------------------------------------- */

    renderReviews();

});