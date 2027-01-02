
document.addEventListener("DOMContentLoaded", function () {

    const API_URL = "/store/seller/notifications/";

    const notificationList = document.querySelectorAll(
        ".notification-item"
    );

    const unreadCount = document.getElementById("unreadCount");
    const allCount = document.getElementById("allCount");
    const emptyState = document.getElementById("notificationEmpty");

    const markAllButton = document.getElementById("markAllRead");
    const clearAllButton = document.getElementById("clearAllNotifications");

    const tabs = document.querySelectorAll(".notification-tab");

    let notifications = [];
    let activeFilter = "all";

    // CSRF TOKEN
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

    // API REQUEST
    async function apiRequest(url, method = "GET") {

        const options = {
            method: method,
            credentials: "same-origin",
            headers: {
                "Content-Type": "application/json"
            }
        };

        if (method === "POST") {
            options.headers["X-CSRFToken"] = getCookie("csrftoken");
        }

        const response = await fetch(url, options);
        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Request failed.");
        }

        return data;
    }

    // TIME FORMAT
    function formatTime(dateString) {

        const date = new Date(dateString);

        if (isNaN(date.getTime())) return "";

        const now = new Date();
        const diff = Math.max(0, now - date);

        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);
        const days = Math.floor(diff / 86400000);

        if (minutes < 1) return "Just now";
        if (minutes < 60) return minutes + " minutes ago";
        if (hours < 24) return hours + " hours ago";
        if (days === 1) return "Yesterday";
        if (days < 7) return days + " days ago";

        return date.toLocaleDateString();
    }

    // RENDER NOTIFICATIONS
    function renderNotifications() {

        const existingItems = document.querySelectorAll(
            ".notification-item"
        );

        existingItems.forEach(item => item.remove());

        document.querySelectorAll(".notification-group").forEach(group => {
            group.style.display = "none";
        });

        const groups = {};

        const filtered = notifications.filter(notification =>
            activeFilter === "all" ||
            notification.category === activeFilter
        );

        filtered.forEach(notification => {

            const date = new Date(notification.created_at);
            const today = new Date();

            const isToday =
                date.toDateString() === today.toDateString();

            const groupName = isToday ? "TODAY" : "EARLIER";

            if (!groups[groupName]) {
                groups[groupName] = [];
            }

            groups[groupName].push(notification);
        });

        Object.entries(groups).forEach(([groupName, items]) => {

            const group = Array.from(
                document.querySelectorAll(".notification-group")
            ).find(element =>
                element.querySelector(".notification-date-heading")
                    ?.textContent.trim() === groupName
            );

            if (!group) return;

            group.style.display = "block";

            items.forEach(notification => {

                const article = document.createElement("article");

                article.className = "notification-item" +
                    (notification.is_read ? "" : " unread");

                article.dataset.category = notification.category;

                const iconMap = {
                    orders: "▤",
                    products: "♧",
                    account: "♙"
                };

                const safeTitle = escapeHTML(notification.title);
                const safeMessage = escapeHTML(notification.message);

                article.innerHTML = `
                    <div class="notification-type-icon">
                        ${iconMap[notification.category] || "♧"}
                    </div>

                    <div class="notification-details">
                        <div class="notification-title-row">
                            <h3>${safeTitle}</h3>
                            ${notification.is_read ? "" :
                                '<span class="unread-indicator"></span>'}
                        </div>

                        <p>${safeMessage}</p>

                        <span class="notification-time">
                            ${formatTime(notification.created_at)}
                        </span>
                    </div>

                    <button type="button"
                            class="notification-read-btn"
                            data-id="${notification.id}"
                            aria-label="Mark notification as read"
                            title="Mark as read">
                        ✓
                    </button>
                `;

                group.appendChild(article);

            });

        });

        const unread = notifications.filter(n => !n.is_read).length;

        unreadCount.textContent = unread;
        allCount.textContent = notifications.length;

        emptyState.hidden = filtered.length !== 0;

    }

    // ESCAPE HTML
    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[character]);
    }

    // LOAD NOTIFICATIONS
    async function loadNotifications() {

        try {

            const data = await apiRequest(API_URL + "get/");

            notifications = data.notifications || [];

            renderNotifications();

        } catch (error) {

            console.error("Notification loading error:", error);
            alert("Unable to load notifications.");

        }

    }

    // MARK ONE AS READ
    document.addEventListener("click", async function (event) {

        const button = event.target.closest(".notification-read-btn");

        if (!button) return;

        const id = button.dataset.id;

        try {

            await apiRequest(
                API_URL + id + "/read/",
                "POST"
            );

            const notification = notifications.find(
                item => String(item.id) === String(id)
            );

            if (notification) {
                notification.is_read = true;
            }

            renderNotifications();

        } catch (error) {
            alert(error.message);
        }

    });

    // MARK ALL AS READ
    markAllButton?.addEventListener("click", async function () {

        try {

            await apiRequest(
                API_URL + "mark-all-read/",
                "POST"
            );

            notifications.forEach(notification => {
                notification.is_read = true;
            });

            renderNotifications();

        } catch (error) {
            alert(error.message);
        }

    });

    // CLEAR ALL
    clearAllButton?.addEventListener("click", async function () {

        if (!confirm("Are you sure you want to clear all notifications?")) {
            return;
        }

        try {

            await apiRequest(
                API_URL + "clear/",
                "POST"
            );

            notifications = [];
            renderNotifications();

        } catch (error) {
            alert(error.message);
        }

    });

    // FILTER TABS
    tabs.forEach(tab => {

        tab.addEventListener("click", function () {

            tabs.forEach(item => item.classList.remove("active"));

            this.classList.add("active");

            activeFilter = this.dataset.filter;

            renderNotifications();

        });

    });

    // INITIAL LOAD
    loadNotifications();

});
