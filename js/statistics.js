
document.addEventListener("DOMContentLoaded", function () {

    const battingBox = document.getElementById("battingStats");
    const bowlingBox = document.getElementById("bowlingStats");
    const fieldingBox = document.getElementById("fieldingStats");
    const searchInput = document.getElementById("playerSearch");
    const seasonSelect = document.getElementById("statisticsSeasonSelect");

    if (!battingBox || !bowlingBox) return;

    function loadData(key) {
        try {
            const data = JSON.parse(localStorage.getItem(key) || "[]");
            return Array.isArray(data) ? data : [];
        } catch (error) {
            return [];
        }
    }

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

    function oversText(balls) {
        return Math.floor(balls / 6) + "." + (balls % 6);
    }

    function renderStats() {
        const performances = loadData("dcplPlayerPerformances");
        const scores = loadData("dcplScores");
        const matches = loadData("dcplMatches");

        const search = searchInput
            ? searchInput.value.trim().toLowerCase()
            : "";

        const selectedSeason = seasonSelect
            ? seasonSelect.value
            : "";

        let batting = [];
        let bowling = [];
        let teams = {};

        performances.forEach(function (p) {

            if (selectedSeason && p.seasonId !== selectedSeason) return;

            const match = matches.find(function (m) {
                return String(m.id) === String(p.matchId);
            });

            if (!match) return;

            const score = scores.find(function (s) {
                return String(s.matchId) === String(p.matchId);
            });

            if (!score) return;

            const aName = p.playerAName || p.teamAName;
            const bName = p.playerBName || p.teamBName;

            if (aName && aName.toLowerCase().includes(search)) {
                batting.push({
                    name: aName,
                    runs: Number(p.runsA) || 0,
                    balls: Number(p.ballsA) || 0
                });

                bowling.push({
                    name: aName,
                    wickets: Number(p.wicketsA) || 0,
                    conceded: Number(p.concededA) || 0,
                    balls: Number(p.bowlingBallsA) ||
                        Math.round((Number(p.oversA) || 0) * 10 / 10 * 6)
                });
            }

            if (bName && bName.toLowerCase().includes(search)) {
                batting.push({
                    name: bName,
                    runs: Number(p.runsB) || 0,
                    balls: Number(p.ballsB) || 0
                });

                bowling.push({
                    name: bName,
                    wickets: Number(p.wicketsB) || 0,
                    conceded: Number(p.concededB) || 0,
                    balls: Number(p.bowlingBallsB) ||
                        Math.round((Number(p.oversB) || 0) * 10 / 10 * 6)
                });
            }

            [match.teamAName, match.teamBName].forEach(function (name) {
                if (!name) return;

                if (!teams[name]) {
                    teams[name] = {
                        matches: 0,
                        runs: 0,
                        wickets: 0,
                        wins: 0,
                        losses: 0,
                        highest: 0
                    };
                }
            });

            if (teams[match.teamAName]) {
                teams[match.teamAName].matches++;
                teams[match.teamAName].runs += Number(score.runsA) || 0;
                teams[match.teamAName].wickets += Number(score.wicketsA) || 0;
                teams[match.teamAName].highest = Math.max(
                    teams[match.teamAName].highest,
                    Number(score.runsA) || 0
                );

                if (score.winnerName === match.teamAName) {
                    teams[match.teamAName].wins++;
                } else if (score.winnerName === match.teamBName) {
                    teams[match.teamAName].losses++;
                }
            }

            if (teams[match.teamBName]) {
                teams[match.teamBName].matches++;
                teams[match.teamBName].runs += Number(score.runsB) || 0;
                teams[match.teamBName].wickets += Number(score.wicketsB) || 0;
                teams[match.teamBName].highest = Math.max(
                    teams[match.teamBName].highest,
                    Number(score.runsB) || 0
                );

                if (score.winnerName === match.teamBName) {
                    teams[match.teamBName].wins++;
                } else if (score.winnerName === match.teamAName) {
                    teams[match.teamBName].losses++;
                }
            }
        });

        battingBox.innerHTML = batting.length
            ? batting.map(function (p) {
                return "<p><strong>" + escapeHTML(p.name) +
                    "</strong> — Runs: " + p.runs +
                    " | Highest: " + p.runs +
                    " | Strike Rate: " +
                    (p.balls ? (p.runs * 100 / p.balls).toFixed(2) : "0.00") +
                    "</p>";
            }).join("")
            : "No batting statistics available.";

        bowlingBox.innerHTML = bowling.length
            ? bowling.map(function (p) {
                return "<p><strong>" + escapeHTML(p.name) +
                    "</strong> — Wickets: " + p.wickets +
                    " | Overs: " + oversText(p.balls) +
                    " | Runs: " + p.conceded +
                    " | Economy: " +
                    (p.balls ? (p.conceded * 6 / p.balls).toFixed(2) : "0.00") +
                    "</p>";
            }).join("")
            : "No bowling statistics available.";

        if (fieldingBox) {
            fieldingBox.innerHTML = Object.keys(teams).length
                ? Object.keys(teams).map(function (name) {
                    const t = teams[name];
                    return "<p><strong>" + escapeHTML(name) +
                        "</strong> — Matches: " + t.matches +
                        " | Won: " + t.wins +
                        " | Lost: " + t.losses +
                        " | Runs: " + t.runs +
                        " | Wickets Lost: " + t.wickets +
                        " | Highest Score: " + t.highest +
                        " | Average Score: " +
                        (t.matches ? (t.runs / t.matches).toFixed(2) : "0.00") +
                        "</p>";
                }).join("")
                : "No team statistics available.";
        }
    }

    if (searchInput) {
        searchInput.addEventListener("input", renderStats);
    }

    if (seasonSelect) {
        seasonSelect.addEventListener("change", renderStats);

        const seasons = loadData("dcplSeasons");
        seasonSelect.innerHTML = '<option value="">All Seasons</option>';

        seasons.forEach(function (season) {
            const option = document.createElement("option");
            option.value = season.id;
            option.textContent = season.name + " (" + season.year + ")";
            seasonSelect.appendChild(option);
        });

        const activeSeason = localStorage.getItem("dcplActiveSeason") || "";
        if (seasons.some(function (s) {
            return s.id === activeSeason;
        })) {
            seasonSelect.value = activeSeason;
        }
    }

    renderStats();

});
