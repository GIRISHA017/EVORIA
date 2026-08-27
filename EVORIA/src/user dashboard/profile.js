// Global API Configuration
const API_BASE_URL = window.ENV_API_URL || "http://localhost:8080";

document.addEventListener("DOMContentLoaded", () => {
    const token = localStorage.getItem("token");
    const storedUserRaw = localStorage.getItem("evoria_user");
    const storedUser = storedUserRaw ? JSON.parse(storedUserRaw) : null;

    const profileForm = document.getElementById("profileForm");
    const fullNameInput = document.getElementById("fullName");
    const emailInput = document.getElementById("email");
    const phoneInput = document.getElementById("phone");
    const locationInput = document.getElementById("location");
    const bioInput = document.getElementById("bio");
    const avatarUpload = document.getElementById("avatarUpload");
    const avatarPreview = document.getElementById("avatarPreview");

    const displayName = document.getElementById("displayName");
    const displayEmail = document.getElementById("displayEmail");
    const toastMsg = document.getElementById("toastMsg");

    let currentAvatarDataUrl = null;

    // Load initial values from localStorage if available
    if (storedUser) {
        if (fullNameInput) fullNameInput.value = storedUser.fullName || storedUser.name || "";
        if (emailInput) emailInput.value = storedUser.email || "";
        if (phoneInput) phoneInput.value = storedUser.phone || storedUser.phoneNumber || "+91 98765 43210";
        if (displayName) displayName.textContent = storedUser.fullName || storedUser.name || "User";
        if (displayEmail) displayEmail.textContent = `${storedUser.email || "user@evoria.com"} • ${storedUser.phone || "+91 98765 43210"}`;
        
        const initials = (storedUser.fullName || storedUser.name || "EV").split(" ").map(n => n[0]).join("").toUpperCase().substring(0, 2);
        if (avatarPreview && !avatarPreview.style.backgroundImage) avatarPreview.textContent = initials;
    }

    // Load Profile from Backend API
    async function fetchProfile() {
        if (!token) return;

        try {
            const response = await fetch(`${API_BASE_URL}/users/profile`, {
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                }
            });

            if (!response.ok) throw new Error("Could not fetch profile from backend.");

            const user = await response.json();

            if (user.fullName || user.name) {
                const nameVal = user.fullName || user.name;
                if (fullNameInput) fullNameInput.value = nameVal;
                if (displayName) displayName.textContent = nameVal;
                
                const initials = nameVal.split(" ").map(n => n[0]).join("").toUpperCase().substring(0, 2);
                if (avatarPreview && !currentAvatarDataUrl) avatarPreview.textContent = initials;
            }

            if (user.email) {
                if (emailInput) emailInput.value = user.email;
            }

            if (user.phone || user.phoneNumber) {
                const phoneVal = user.phone || user.phoneNumber;
                if (phoneInput) phoneInput.value = phoneVal;
                if (displayEmail) displayEmail.textContent = `${user.email} • ${phoneVal}`;
            }

            if (user.profileImage && avatarPreview) {
                avatarPreview.style.backgroundImage = `url('${user.profileImage}')`;
                avatarPreview.style.backgroundSize = "cover";
                avatarPreview.style.backgroundPosition = "center";
                avatarPreview.textContent = "";
            }

        } catch (err) {
            console.warn("Backend profile endpoint offline, using local profile:", err);
        }
    }

    fetchProfile();

    // Avatar Upload Preview
    if (avatarUpload) {
        avatarUpload.addEventListener("change", e => {
            const file = e.target.files[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onload = event => {
                currentAvatarDataUrl = event.target.result;
                if (avatarPreview) {
                    avatarPreview.style.backgroundImage = `url('${currentAvatarDataUrl}')`;
                    avatarPreview.style.backgroundSize = "cover";
                    avatarPreview.style.backgroundPosition = "center";
                    avatarPreview.textContent = "";
                }
            };
            reader.readAsDataURL(file);
        });
    }

    // Save Profile to Backend API
    if (profileForm) {
        profileForm.addEventListener("submit", async e => {
            e.preventDefault();

            const nameVal = fullNameInput.value.trim();
            const emailVal = emailInput.value.trim();
            const phoneVal = phoneInput ? phoneInput.value.trim() : "";
            const locationVal = locationInput ? locationInput.value.trim() : "";
            const bioVal = bioInput ? bioInput.value.trim() : "";

            const payload = {
                fullName: nameVal,
                name: nameVal,
                email: emailVal,
                phone: phoneVal,
                phoneNumber: phoneVal,
                location: locationVal,
                bio: bioVal,
                ...(currentAvatarDataUrl ? { profileImage: currentAvatarDataUrl } : {})
            };

            let success = false;

            if (token) {
                try {
                    const response = await fetch(`${API_BASE_URL}/users/profile`, {
                        method: "PUT",
                        headers: {
                            "Authorization": `Bearer ${token}`,
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify(payload)
                    });

                    if (response.ok) {
                        success = true;
                    }
                } catch (err) {
                    console.warn("Backend profile update fallback:", err);
                }
            }

            // Update UI & localStorage
            if (displayName) displayName.textContent = nameVal;
            if (displayEmail) displayEmail.textContent = `${emailVal} • ${phoneVal}`;

            const updatedUserObj = {
                ...storedUser,
                id: storedUser?.id,
                fullName: nameVal,
                name: nameVal,
                email: emailVal,
                phone: phoneVal,
                role: storedUser?.role || 'USER'
            };
            localStorage.setItem("evoria_user", JSON.stringify(updatedUserObj));

            showToast("Profile updated successfully!");
        });
    }

    function showToast(message) {
        if (!toastMsg) return;
        toastMsg.innerHTML = `<span>🎉</span> ${message}`;
        toastMsg.classList.add("show");
        setTimeout(() => toastMsg.classList.remove("show"), 3000);
    }
});