const API_BASE_URL = window.ENV_API_URL || "http://localhost:8080";

document.addEventListener("DOMContentLoaded", () => {
    const token = localStorage.getItem("token");
    const user = JSON.parse(localStorage.getItem("evoria_user") || "null");

    const openReviewModalBtn = document.getElementById("openReviewModalBtn");
    const reviewModal = document.getElementById("reviewModal");
    const modalCloseBtn = document.getElementById("modalCloseBtn");
    const writeReviewForm = document.getElementById("writeReviewForm");
    const starSelect = document.getElementById("starSelect");
    const reviewsList = document.getElementById("reviewsList");
    const toastMsg = document.getElementById("toastMsg");

    let selectedRating = 5;

    // Load Events into Review Modal Select Dropdown
    const reviewEventSelect = document.getElementById("reviewEvent");
    fetch(`${API_BASE_URL}/events`)
        .then(response => response.ok ? response.json() : [])
        .then(events => {
            if (!events.length || !reviewEventSelect) return;
            reviewEventSelect.innerHTML = events.map(event =>
                `<option value="${event.id}">${event.title}</option>`
            ).join("");
        })
        .catch(() => {});

    // Fetch and Render Reviews from Backend Database API
    async function loadReviews() {
        if (!reviewsList) return;

        try {
            const response = await fetch(`${API_BASE_URL}/reviews`);
            if (response.ok) {
                const reviews = await response.json();
                if (reviews && reviews.length > 0) {
                    reviewsList.innerHTML = "";
                    reviews.forEach(review => {
                        const card = renderReviewCard(review);
                        reviewsList.appendChild(card);
                    });
                }
            }
        } catch (err) {
            console.warn("Backend reviews fetch offline, retaining existing view:", err);
        }
    }

    function renderReviewCard(data) {
        const card = document.createElement("div");
        card.className = "review-card";

        const title = data.eventTitle || "EVORIA Event";
        const author = data.userName || user?.fullName || user?.name || "Verified Guest";
        const comment = data.comment || data.reviewText || "";
        const rating = data.rating || 5;

        let starsHtml = "";
        for (let i = 1; i <= 5; i++) {
            starsHtml += i <= rating
                ? '<i class="fa-solid fa-star"></i>'
                : '<i class="fa-regular fa-star"></i>';
        }

        card.innerHTML = `
            <div class="review-top">
                <div class="event-info-group">
                    <img src="../assets/music_fest.png" alt="${title}" class="event-thumb" onerror="this.src='../assets/music_fest.png'">
                    <div>
                        <h4 style="font-size:17px; font-weight:700;">${title}</h4>
                        <div style="font-size:12.5px; color:var(--text-muted);">Reviewed by <strong>${author}</strong> &bull; Just now</div>
                    </div>
                </div>
                <div class="stars">${starsHtml} (${rating}.0)</div>
            </div>
            <p class="review-comment">"${comment}"</p>
        `;
        return card;
    }

    loadReviews();

    // Star Rating Interactivity
    if (starSelect) {
        const stars = starSelect.querySelectorAll("i");
        stars.forEach(star => {
            star.addEventListener("click", () => {
                selectedRating = Number(star.dataset.rating);
                stars.forEach((s, index) => {
                    s.classList.toggle("active", index < selectedRating);
                });
            });
        });
    }

    // Modal Handlers
    if (openReviewModalBtn && reviewModal) {
        openReviewModalBtn.addEventListener("click", () => {
            reviewModal.classList.add("active");
        });
    }

    if (modalCloseBtn && reviewModal) {
        modalCloseBtn.addEventListener("click", () => {
            reviewModal.classList.remove("active");
        });
    }

    // Submit Review to Backend Database
    if (writeReviewForm) {
        writeReviewForm.addEventListener("submit", async e => {
            e.preventDefault();

            const eventSelect = document.getElementById("reviewEvent");
            const eventId = eventSelect ? Number(eventSelect.value) : 1;
            const eventName = eventSelect && eventSelect.options[eventSelect.selectedIndex] 
                ? eventSelect.options[eventSelect.selectedIndex].text 
                : "EVORIA Event";
            const reviewText = document.getElementById("reviewText").value.trim();

            if (!reviewText) return;

            let savedToBackend = false;

            if (token) {
                try {
                    const response = await fetch(`${API_BASE_URL}/reviews`, {
                        method: "POST",
                        headers: {
                            "Authorization": `Bearer ${token}`,
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            eventId: eventId,
                            rating: selectedRating,
                            comment: reviewText
                        })
                    });

                    if (response.ok) {
                        savedToBackend = true;
                    }
                } catch (error) {
                    console.warn("Backend review submission fallback:", error);
                }
            }

            const card = renderReviewCard({
                eventTitle: eventName,
                userName: user?.fullName || user?.name || "Girisha Varshini J",
                comment: reviewText,
                rating: selectedRating
            });

            reviewsList.prepend(card);
            if (reviewModal) reviewModal.classList.remove("active");
            writeReviewForm.reset();
            showToast(savedToBackend ? "Review saved to database!" : "Review posted!");
        });
    }

    function showToast(message) {
        if (!toastMsg) return;
        toastMsg.innerHTML = `<span>🎉</span> ${message}`;
        toastMsg.classList.add("show");
        setTimeout(() => toastMsg.classList.remove("show"), 3000);
    }
});
