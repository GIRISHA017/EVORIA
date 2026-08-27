const API_BASE_URL = window.ENV_API_URL || "http://localhost:8080";

document.addEventListener("DOMContentLoaded", () => {
    const token = localStorage.getItem("token");
    const userRaw = localStorage.getItem("evoria_user");
    const user = userRaw ? JSON.parse(userRaw) : null;
    const container = document.getElementById("notifContainer");
    const markAllReadBtn = document.getElementById("markAllReadBtn");

    const headers = () => ({
        "Content-Type": "application/json",
        ...(token ? { "Authorization": `Bearer ${token}` } : {})
    });

    async function loadNotifications() {
        if (!container) return;

        try {
            const userId = user?.id || 1;
            const response = await fetch(`${API_BASE_URL}/notifications/user/${userId}`, { headers: headers() });
            if (response.ok) {
                const notifications = await response.json();
                if (!notifications || !notifications.length) {
                    container.innerHTML = `
                        <div style="text-align:center; padding:48px; background:var(--bg-card); border:1px dashed var(--border-card); border-radius:16px;">
                            <i class="fa-solid fa-bell-slash" style="font-size:36px; color:var(--text-muted); margin-bottom:12px;"></i>
                            <h4 style="font-size:16px; font-weight:700;">No Notifications Yet</h4>
                            <p style="font-size:13px; color:var(--text-muted); margin-top:4px;">System and event updates will appear here.</p>
                        </div>
                    `;
                    return;
                }

                container.innerHTML = notifications.map(n => `
                    <div class="notif-card ${!n.read ? 'unread' : ''}">
                        <div style="display:flex; align-items:center; gap:16px;">
                            <div style="width:40px; height:40px; border-radius:10px; background:rgba(139,92,246,0.15); color:var(--primary-light); display:flex; align-items:center; justify-content:center; font-size:18px;">
                                <i class="fa-solid fa-bell"></i>
                            </div>
                            <div>
                                <h4 style="font-size:15px; font-weight:700;">${n.title || 'System Notification'}</h4>
                                <p style="font-size:13px; color:var(--text-muted); margin-top:2px;">${n.message || ''}</p>
                            </div>
                        </div>
                        <button onclick="deleteNotification(${n.notificationId || n.id})" style="padding:6px 12px; border-radius:6px; border:1px solid rgba(244,63,94,0.3); background:rgba(244,63,94,0.1); color:var(--rose); font-size:12px; cursor:pointer;"><i class="fa-solid fa-trash"></i></button>
                    </div>
                `).join("");
            } else {
                throw new Error("Failed to load notifications.");
            }
        } catch (err) {
            console.warn("Notifications load error:", err);
        }
    }

    window.deleteNotification = async function(id) {
        try {
            await fetch(`${API_BASE_URL}/notifications/${id}`, {
                method: "DELETE",
                headers: headers()
            });
            loadNotifications();
        } catch (e) {}
    };

    if (markAllReadBtn) {
        markAllReadBtn.addEventListener("click", () => {
            document.querySelectorAll(".notif-card").forEach(c => c.classList.remove("unread"));
            alert("All notifications marked as read.");
        });
    }

    loadNotifications();
});
