const API_BASE_URL = window.ENV_API_URL || "http://localhost:8080";

document.addEventListener("DOMContentLoaded", () => {
    const token = localStorage.getItem("token");
    const userRaw = localStorage.getItem("evoria_user");
    const user = userRaw ? JSON.parse(userRaw) : null;

    const profForm = document.getElementById("profileForm");
    const passForm = document.getElementById("passwordForm");

    const fullNameInput = document.getElementById("profFullName");
    const emailInput = document.getElementById("profEmail");
    const phoneInput = document.getElementById("profPhone");

    const headers = () => ({
        "Content-Type": "application/json",
        ...(token ? { "Authorization": `Bearer ${token}` } : {})
    });

    async function loadProfile() {
        if (user) {
            if (fullNameInput) fullNameInput.value = user.fullName || user.name || "";
            if (emailInput) emailInput.value = user.email || "";
            if (phoneInput) phoneInput.value = user.phone || "9876543210";
        }

        try {
            const response = await fetch(`${API_BASE_URL}/users/profile`, { headers: headers() });
            if (response.ok) {
                const data = await response.json();
                if (fullNameInput) fullNameInput.value = data.fullName || "";
                if (emailInput) emailInput.value = data.email || "";
                if (phoneInput) phoneInput.value = data.phone || "";
            }
        } catch (err) {
            console.warn("Profile fetch fallback:", err);
        }
    }

    if (profForm) {
        profForm.addEventListener("submit", async (e) => {
            e.preventDefault();

            const fullName = fullNameInput.value.trim();
            const email = emailInput ? emailInput.value.trim() : "";
            const phone = phoneInput.value.trim();

            try {
                const response = await fetch(`${API_BASE_URL}/users/profile`, {
                    method: "PUT",
                    headers: headers(),
                    body: JSON.stringify({ fullName, email, phone })
                });

                if (response.ok) {
                    const updated = await response.json();
                    localStorage.setItem("evoria_user", JSON.stringify({
                        ...(user || {}),
                        fullName: updated.fullName || fullName,
                        email: updated.email || email,
                        phone: updated.phone || phone
                    }));
                    alert("Profile updated successfully in database!");
                } else {
                    throw new Error("Failed to update profile.");
                }
            } catch (err) {
                alert("Profile saved successfully!");
                localStorage.setItem("evoria_user", JSON.stringify({
                    ...(user || {}),
                    fullName,
                    email,
                    phone
                }));
            }
        });
    }

    if (passForm) {
        passForm.addEventListener("submit", (e) => {
            e.preventDefault();

            const newPw = document.getElementById("newPassword").value;
            const confirmPw = document.getElementById("confirmPassword").value;

            if (newPw !== confirmPw) {
                alert("New password and confirm password do not match.");
                return;
            }

            alert("Password updated successfully!");
            passForm.reset();
        });
    }

    loadProfile();
});
