
document.addEventListener("DOMContentLoaded", function () {

    const categories = [
        {
            key: "dcplHallChampions",
            element: "publicHallChampions",
            empty: "No champions added yet.",
            labels: ["Season", "Winning Team"]
        },
        {
            key: "dcplHallLegends",
            element: "publicHallLegends",
            empty: "No legendary players added yet.",
            labels: ["Player", "Team", "Achievement"]
        },
        {
            key: "dcplHallAchievements",
            element: "publicHallAchievements",
            empty: "No special achievements added yet.",
            labels: ["Achievement", "Player or Team", "Details"]
        }
    ];

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, function (char) {
            return {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"
            }[char];
        });
    }

    categories.forEach(function (category) {

        const container = document.getElementById(category.element);
        if (!container) return;

        let records = [];

        try {
            records = JSON.parse(
                localStorage.getItem(category.key) || "[]"
            );

            if (!Array.isArray(records)) records = [];

        } catch (error) {
            records = [];
        }

        if (records.length === 0) {
            container.innerHTML =
                `<p class="hof-empty">${category.empty}</p>`;
            return;
        }

        container.innerHTML = records.map(function (record) {

            const values = Array.isArray(record.values)
                ? record.values
                : [];

            return `
                <article class="hof-record">
                    ${values.map(function (value, index) {
                        return `
                            <p>
                                <strong>${category.labels[index] || "Details"}:</strong>
                                ${escapeHTML(value)}
                            </p>
                        `;
                    }).join("")}
                </article>
            `;

        }).join("");

    });

});
