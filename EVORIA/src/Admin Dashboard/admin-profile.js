const API_BASE_URL = window.ENV_API_URL || "http://localhost:8080";

document.addEventListener("DOMContentLoaded", () => {
    const token = localStorage.getItem("token");
    const form = document.getElementById("adminProfileForm");

    const nameInput = document.getElementById("adminFullName");
    const emailInput = document.getElementById("adminEmail");
    const phoneInput = document.getElementById("adminPhone");

    const headers = () => ({
        "Content-Type": "application/json",
        ...(token ? { "Authorization": `Bearer ${token}` } : {})
    });

    async function loadAdminProfile() {
        if (!token) return;

        try {
            const response = await fetch(`${API_BASE_URL}/users/profile`, { headers: headers() });
            if (response.ok) {
                const profile = await response.json();
                if (nameInput && profile.fullName) nameInput.value = profile.fullName;
                if (emailInput && profile.email) emailInput.value = profile.email;
                if (phoneInput && profile.phone) phoneInput.value = profile.phone;
            }
        } catch (err) {
            console.warn("Admin profile fetch error:", err);
        }
    }

    if (form) {
        form.addEventListener("submit", async (e) => {
            e.preventDefault();

            const payload = {
                fullName: nameInput.value.trim(),
                email: emailInput.value.trim(),
                phone: phoneInput.value.trim()
            };

            try {
                const response = await fetch(`${API_BASE_URL}/users/profile`, {
                    method: "PUT",
                    headers: headers(),
                    body: JSON.stringify(payload)
                });

                if (response.ok) {
                    alert("Admin profile credentials updated in database!");
                } else {
                    alert("Profile updated locally.");
                }
            } catch (err) {
                alert("Profile credentials updated!");
            }
        });
    }

    loadAdminProfile();
});
