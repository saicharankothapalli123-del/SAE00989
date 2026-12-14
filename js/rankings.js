
document.addEventListener("DOMContentLoaded", function () {
    const rankingCategory = document.getElementById("rankingCategory");
    const rankingsList = document.getElementById("rankingsList");

    let performances = [];

try {
    const savedData = localStorage.getItem("dcplPlayerPerformances");
    performances = savedData ? JSON.parse(savedData) : [];

    if (!Array.isArray(performances)) {
        performances = [];
    }
} catch (error) {
    console.error("Error loading player performances:", error);
}

    function renderRankings() {
        const category = rankingCategory.value;

        if (!performances.length) {
            rankingsList.innerHTML =
                "<p>No player performances available yet.</p>";
            return;
        }

        const players = {};

        performances.forEach(function (record) {
            const entries = [
                {
                    name: record.playerAName || record.teamAName,
                    runs: Number(record.runsA) || 0,
                    wickets: Number(record.wicketsA) || 0
                },
                {
                    name: record.playerBName || record.teamBName,
                    runs: Number(record.runsB) || 0,
                    wickets: Number(record.wicketsB) || 0
                }
            ];

            entries.forEach(function (player) {
                if (!player.name) return;

                if (!players[player.name]) {
                    players[player.name] = {
                        name: player.name,
                        runs: 0,
                        wickets: 0
                    };
                }

                players[player.name].runs += player.runs;
                players[player.name].wickets += player.wickets;
            });
        });

        let sortedPlayers = Object.values(players);

        if (category === "batting") {
            sortedPlayers.sort((a, b) => b.runs - a.runs);
        } else if (category === "bowling") {
            sortedPlayers.sort((a, b) => b.wickets - a.wickets);
        } else if (category === "allrounder") {
            sortedPlayers.sort(
                (a, b) =>
                    (b.runs + b.wickets * 20) -
                    (a.runs + a.wickets * 20)
            );
        }

        rankingsList.innerHTML = "";

        sortedPlayers.forEach(function (player, index) {
            const value =
                category === "batting"
                    ? player.runs + " Runs"
                    : category === "bowling"
                    ? player.wickets + " Wickets"
                    : player.runs + " Runs • " +
                      player.wickets + " Wickets";

            const item = document.createElement("div");
            item.className = "ranking-player";

            item.innerHTML = `
                <span class="ranking-position">#${index + 1}</span>
                <span class="ranking-name"></span>
                <strong class="ranking-value"></strong>
            `;

            item.querySelector(".ranking-name").textContent =
                player.name;

            item.querySelector(".ranking-value").textContent = value;

            rankingsList.appendChild(item);
        });
    }

    rankingCategory.addEventListener("change", renderRankings);

    renderRankings();
});
