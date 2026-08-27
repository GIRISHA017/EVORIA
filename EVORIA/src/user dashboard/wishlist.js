// ======================================
// EVORIA - WISHLIST.JS
// ======================================

const API_BASE_URL = window.ENV_API_URL || "http://localhost:8080";

document.addEventListener("DOMContentLoaded", () => {
    checkLogin();
    loadWishlist();
    initializeLogout();
});

function checkLogin() {
    const token = localStorage.getItem("token");
    if (!token) {
        window.location.href = "../auth/login.html";
    }
}

async function loadWishlist() {
    const grid = document.getElementById("wishlistGrid");
    const countText = document.getElementById("wishlistCountText");
    const emptyState = document.getElementById("emptyWishlistState");

    if (!grid) return;

    const token = localStorage.getItem("token");
    const user = JSON.parse(localStorage.getItem("evoria_user") || "{}");

    let wishlistItems = [];
    let backendSuccess = false;

    if (user && user.id && token) {
        try {
            const response = await fetch(`${API_BASE_URL}/wishlist/user/${user.id}`, {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            });

            if (response.ok) {
                wishlistItems = await response.json();
                backendSuccess = true;
            }
        } catch (error) {
            console.warn("Backend wishlist fetch offline, loading local fallback:", error);
        }
    }

    if (!backendSuccess || !wishlistItems.length) {
        const localRaw = localStorage.getItem("evoria_wishlist");
        if (localRaw) {
            try {
                wishlistItems = JSON.parse(localRaw);
            } catch (e) {}
        }
    }

    grid.innerHTML = "";

    if (!wishlistItems || wishlistItems.length === 0) {
        if (emptyState) emptyState.style.display = "flex";
        if (countText) countText.textContent = "0 saved events";
        return;
    }

    if (emptyState) emptyState.style.display = "none";
    if (countText) countText.textContent = `${wishlistItems.length} saved event${wishlistItems.length === 1 ? '' : 's'}`;

    wishlistItems.forEach(item => {
        const wishlistId = item.wishlistId || item.id;
        const eventId = item.eventId || item.id;
        const title = item.eventTitle || item.title || "Event";
        const venue = item.venue || "Cyber Arena";
        const date = item.eventDate || item.date || "Oct 15, 2026";
        const price = item.ticketPrice ? `₹${item.ticketPrice}` : (item.price || "₹89");
        const image = item.imageUrl || item.image || "../assets/music_fest.png";

        const card = document.createElement("div");
        card.className = "wish-card";
        card.innerHTML = `
            <img src="${image}" alt="${title}" class="wish-img" onerror="this.src='../assets/music_fest.png'">
            <div class="wish-body">
                <h3 class="wish-title">${title}</h3>
                <p class="wish-meta"><i class="fa-regular fa-calendar"></i> ${date} • <i class="fa-solid fa-location-dot"></i> ${venue}</p>
                <div style="font-size:16px; font-weight:800; color:var(--amber); margin-bottom:12px;">${price}</div>
                <div class="btn-group">
                    <button class="btn-primary" onclick="bookEvent('${eventId}')"><i class="fa-solid fa-ticket"></i> Book Now</button>
                    <button class="btn-remove" onclick="removeWishlist('${wishlistId}', '${eventId}')"><i class="fa-solid fa-trash-can"></i> Remove</button>
                </div>
            </div>
        `;
        grid.appendChild(card);
    });
}

window.removeWishlist = async function(wishlistId, eventId) {
    const token = localStorage.getItem("token");

    if (!confirm("Remove this event from your wishlist?")) return;

    try {
        if (token && wishlistId && !String(wishlistId).startsWith("ev-")) {
            await fetch(`${API_BASE_URL}/wishlist/${wishlistId}`, {
                method: "DELETE",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            });
        }
    } catch (e) {
        console.warn("Backend remove wishlist failed:", e);
    }

    // Sync local storage
    const raw = localStorage.getItem("evoria_wishlist");
    if (raw) {
        try {
            let list = JSON.parse(raw);
            list = list.filter(item => item.id != wishlistId && item.id != eventId && item.wishlistId != wishlistId);
            localStorage.setItem("evoria_wishlist", JSON.stringify(list));
        } catch (e) {}
    }

    showToast("Event removed from Wishlist", "💔");
    loadWishlist();
};

window.bookEvent = function(eventId) {
    if (eventId) {
        localStorage.setItem("selectedEvent", eventId);
    }
    window.location.href = "discover-events.html";
};

function initializeLogout() {
    const logoutBtn = document.querySelector("a[href*='login.html']");
    if (logoutBtn) {
        logoutBtn.addEventListener("click", (e) => {
            localStorage.removeItem("token");
            localStorage.removeItem("role");
            localStorage.removeItem("email");
            localStorage.removeItem("evoria_user");
        });
    }
}

function showToast(message, icon = "✨") {
    const toastMsg = document.getElementById("toastMsg");
    if (toastMsg) {
        toastMsg.innerHTML = `<span>${icon}</span> ${message}`;
        toastMsg.classList.add("show");
        setTimeout(() => toastMsg.classList.remove("show"), 3000);
    }
}
