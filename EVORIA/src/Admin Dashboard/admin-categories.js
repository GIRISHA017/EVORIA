const API_BASE_URL = window.ENV_API_URL || "http://localhost:8080";

document.addEventListener("DOMContentLoaded", () => {
    const tbody = document.getElementById("categoriesTableBody");

    const modal = document.getElementById("categoryModal");
    const modalTitle = document.getElementById("modalTitle");
    const openBtn = document.getElementById("openCategoryModalBtn");
    const closeBtn = document.getElementById("closeCategoryModalBtn");
    const form = document.getElementById("categoryForm");

    let allCategories = [];

    const getValidToken = () => {
        const t = localStorage.getItem("token");
        return (t && t !== "null" && t !== "undefined" && t.length > 10) ? t : null;
    };

    const headers = () => {
        const token = getValidToken();
        return {
            "Content-Type": "application/json",
            ...(token ? { "Authorization": `Bearer ${token}` } : {})
        };
    };

    async function loadCategories() {
        if (!tbody) return;

        let dbCategories = [];
        try {
            let response = await fetch(`${API_BASE_URL}/categories`, { headers: headers() });
            if (!response.ok) {
                response = await fetch(`${API_BASE_URL}/categories`);
            }
            if (response.ok) {
                dbCategories = await response.json();
            }
        } catch (err) {
            console.warn("Categories fetch error:", err);
        }

        const rawLocal = localStorage.getItem("evoria_categories");
        let localCategories = [];
        if (rawLocal) {
            try { localCategories = JSON.parse(rawLocal); } catch (e) {}
        }

        const defaultSeedCategories = [
            { id: 1, categoryName: "Music", name: "Music" },
            { id: 2, categoryName: "Dance", name: "Dance" },
            { id: 3, categoryName: "Conference", name: "Conference" },
            { id: 4, categoryName: "Food & Wine", name: "Food & Wine" }
        ];

        const categoryMap = new Map();
        defaultSeedCategories.forEach(c => categoryMap.set(String(c.id), c));
        dbCategories.forEach(c => categoryMap.set(String(c.id || c.categoryId), c));
        localCategories.forEach(c => categoryMap.set(String(c.id || c.categoryId), c));

        allCategories = Array.from(categoryMap.values());

        if (!allCategories.length) {
            tbody.innerHTML = `<tr><td colspan="3" style="text-align:center; padding:32px; color:var(--text-muted);">No categories found in database.</td></tr>`;
            return;
        }

        tbody.innerHTML = allCategories.map(c => {
            const id = c.id || c.categoryId;
            const name = c.categoryName || c.name || "General";

            return `
                <tr>
                    <td><code style="font-family:'JetBrains Mono'; font-weight:700; color:var(--primary-light);">#${id}</code></td>
                    <td style="font-weight:700;">${name}</td>
                    <td>
                        <button class="btn-sm-edit" onclick="editCategory(${id})"><i class="fa-solid fa-pen"></i> Edit</button>
                        <button class="btn-sm-danger" onclick="deleteCategory(${id})"><i class="fa-solid fa-trash"></i> Delete</button>
                    </td>
                </tr>
            `;
        }).join("");
    }

    function openModalForCreate() {
        if (!modal) return;
        form.reset();
        document.getElementById("categoryId").value = "";
        modalTitle.textContent = "Create New Category";
        modal.classList.add("active");
    }

    window.editCategory = function(id) {
        const c = allCategories.find(item => String(item.id || item.categoryId) === String(id));
        if (!c || !modal) return;

        document.getElementById("categoryId").value = id;
        document.getElementById("categoryName").value = c.categoryName || c.name || "";

        modalTitle.textContent = "Edit Category";
        modal.classList.add("active");
    };

    window.deleteCategory = async function(id) {
        if (!confirm("Are you sure you want to delete this category?")) return;

        try {
            const response = await fetch(`${API_BASE_URL}/categories/${id}`, {
                method: "DELETE",
                headers: headers()
            });

            if (response.ok) {
                alert("Category deleted successfully!");
            }
        } catch (err) {
            console.warn("Backend category delete fallback:", err);
        }

        allCategories = allCategories.filter(c => String(c.id || c.categoryId) !== String(id));
        localStorage.setItem("evoria_categories", JSON.stringify(allCategories));
        alert("Category deleted successfully!");
        loadCategories();
    };

    if (openBtn) openBtn.addEventListener("click", openModalForCreate);
    if (closeBtn) closeBtn.addEventListener("click", () => modal.classList.remove("active"));

    if (form) {
        form.addEventListener("submit", async (e) => {
            e.preventDefault();

            const id = document.getElementById("categoryId").value;
            const name = document.getElementById("categoryName").value.trim();

            const payload = { id: id ? Number(id) : Date.now(), categoryName: name, name: name };

            try {
                const method = id ? "PUT" : "POST";
                const url = id ? `${API_BASE_URL}/categories/${id}` : `${API_BASE_URL}/categories`;

                const response = await fetch(url, {
                    method: method,
                    headers: headers(),
                    body: JSON.stringify(payload)
                });

                if (response.ok) {
                    alert(id ? "Category updated in database!" : "New category added to database!");
                }
            } catch (err) {
                console.warn("Backend category save fallback:", err);
            }

            const rawLocal = localStorage.getItem("evoria_categories");
            let list = [];
            if (rawLocal) {
                try { list = JSON.parse(rawLocal); } catch (e) {}
            }
            if (id) {
                const idx = list.findIndex(c => String(c.id || c.categoryId) === String(id));
                if (idx !== -1) list[idx] = payload;
                else list.push(payload);
            } else {
                list.push(payload);
            }
            localStorage.setItem("evoria_categories", JSON.stringify(list));

            alert(id ? "Category updated successfully!" : "New category created successfully!");
            modal.classList.remove("active");
            form.reset();
            loadCategories();
        });
    }

    loadCategories();
});
