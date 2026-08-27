const API_BASE_URL = "http://localhost:8080";

document.addEventListener("DOMContentLoaded", () => {

    const token = localStorage.getItem("token");

    const btnSaveSettings = document.getElementById("btnSaveSettings");
    const chkNotif = document.getElementById("chkNotif");
    const chkSms = document.getElementById("chkSms");

    // Load Settings
    async function fetchSettings() {

        try {

            const response = await fetch(`${API_BASE_URL}/users/settings`, {

                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                }

            });

            if (!response.ok)
                throw new Error("Unable to load settings.");

            const settings = await response.json();

            if (chkNotif)
                chkNotif.checked = settings.emailNotifications;

            if (chkSms)
                chkSms.checked = settings.smsNotifications;

        }

        catch (error) {

            console.error(error);

        }

    }

    fetchSettings();

    // Save Settings
    if (btnSaveSettings) {

        btnSaveSettings.addEventListener("click", async () => {

            const payload = {

                emailNotifications: chkNotif ? chkNotif.checked : false,
                smsNotifications: chkSms ? chkSms.checked : false

            };

            try {

                const response = await fetch(`${API_BASE_URL}/users/settings`, {

                    method: "PUT",

                    headers: {

                        "Authorization": `Bearer ${token}`,
                        "Content-Type": "application/json"

                    },

                    body: JSON.stringify(payload)

                });

                if (!response.ok)
                    throw new Error("Unable to save settings.");

                alert("Settings saved successfully!");

            }

            catch (error) {

                alert(error.message);

            }

        });

    }

});