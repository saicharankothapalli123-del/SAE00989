
document.addEventListener("DOMContentLoaded", function () {

    const careerList = document.getElementById("careerList");
    const careerSearch = document.getElementById("careerSearch");

    if (!careerList) return;

    function loadData(key) {
        try {
            const data = JSON.parse(localStorage.getItem(key) || "[]");
            return Array.isArray(data) ? data : [];
        } catch (error) {
            return [];
        }
    }

    const performances = loadData("dcplPlayerPerformances");

    if (performances.length === 0) {
        careerList.innerHTML =
            "<p>No career records available yet. Save player performances first.</p>";
        return;
    }

    const players = {};

    function getPlayer(name) {
        if (!name) return null;

        if (!players[name]) {
            players[name] = {
                name: name,
                matches: 0,
                runs: 0,
                balls: 0,
                highest: 0,
                notOuts: 0,
                wickets: 0,
                oversBalls: 0,
                conceded: 0,
                seasons: new Set(),
                innings: 0,
                bowlingInnings: 0,
                bestWickets: 0,
                bestRuns: Infinity
            };
        }

        return players[name];
    }

    performances.forEach(function (record) {

        const playerA = getPlayer(record.playerAName || record.teamAName);
        const playerB = getPlayer(record.playerBName || record.teamBName);

        if (!playerA || !playerB) return;

        const season = record.seasonId || "Unassigned Season";

        [playerA, playerB].forEach(function (player) {
            player.matches++;
            player.seasons.add(season);
        });

        // Player A batting
        const runsA = Number(record.runsA) || 0;
        const ballsA = Number(record.ballsA) || 0;

        playerA.runs += runsA;
        playerA.balls += ballsA;
        playerA.innings++;
        playerA.highest = Math.max(playerA.highest, runsA);

        // Player A bowling
        const wicketsA = Number(record.wicketsA) || 0;
        const concededA = Number(record.concededA) || 0;

        playerA.wickets += wicketsA;
        playerA.conceded += concededA;
        playerA.oversBalls += Number(
            record.bowlingBallsA !== undefined
                ? record.bowlingBallsA
                : oversToBalls(record.oversA)
        );

        if (Number(record.oversA) > 0) {
            playerA.bowlingInnings++;
        }

        if (
            wicketsA > playerA.bestWickets ||
            (wicketsA === playerA.bestWickets &&
             concededA < playerA.bestRuns)
        ) {
            playerA.bestWickets = wicketsA;
            playerA.bestRuns = concededA;
        }

        // Player B batting
        const runsB = Number(record.runsB) || 0;
        const ballsB = Number(record.ballsB) || 0;

        playerB.runs += runsB;
        playerB.balls += ballsB;
        playerB.innings++;
        playerB.highest = Math.max(playerB.highest, runsB);

        // Player B bowling
        const wicketsB = Number(record.wicketsB) || 0;
        const concededB = Number(record.concededB) || 0;

        playerB.wickets += wicketsB;
        playerB.conceded += concededB;
        playerB.oversBalls += Number(
            record.bowlingBallsB !== undefined
                ? record.bowlingBallsB
                : oversToBalls(record.oversB)
        );

        if (Number(record.oversB) > 0) {
            playerB.bowlingInnings++;
        }

        if (
            wicketsB > playerB.bestWickets ||
            (wicketsB === playerB.bestWickets &&
             concededB < playerB.bestRuns)
        ) {
            playerB.bestWickets = wicketsB;
            playerB.bestRuns = concededB;
        }
    });

    function oversToBalls(overs) {
        const value = Number(overs) || 0;
        const whole = Math.floor(value);
        const balls = Math.round((value - whole) * 10);
        return whole * 6 + balls;
    }

    function formatOvers(balls) {
        return Math.floor(balls / 6) + "." + (balls % 6);
    }

    function renderCareer(searchText) {

        const search = (searchText || "").toLowerCase();

        const list = Object.values(players)
            .filter(function (player) {
                return player.name.toLowerCase().includes(search);
            })
            .sort(function (a, b) {
                return b.runs - a.runs;
            });

        if (list.length === 0) {
            careerList.innerHTML = "<p>No matching player found.</p>";
            return;
        }

        careerList.innerHTML = list.map(function (player) {

            const battingAverage =
                player.innings > 0
                    ? (player.runs / player.innings).toFixed(2)
                    : "0.00";

            const strikeRate =
                player.balls > 0
                    ? ((player.runs / player.balls) * 100).toFixed(2)
                    : "0.00";

            const bowlingOvers = player.oversBalls;
            const economy =
                bowlingOvers > 0
                    ? (player.conceded / (bowlingOvers / 6)).toFixed(2)
                    : "0.00";

            const bowlingAverage =
                player.wickets > 0
                    ? (player.conceded / player.wickets).toFixed(2)
                    : "0.00";

            const bestBowling =
                player.bestWickets > 0
                    ? player.bestWickets + "/" + player.bestRuns
                    : "Not available";

            return `
                <div class="career-player card">

                    <h3>🏏 ${escapeHTML(player.name)}</h3>

                    <p><strong>Matches Played:</strong> ${player.matches}</p>

                    <h4>🏏 Batting Career</h4>

                    <p>Total Runs: ${player.runs}</p>
                    <p>Highest Score: ${player.highest}</p>
                    <p>Batting Average: ${battingAverage}</p>
                    <p>Strike Rate: ${strikeRate}</p>

                    <h4>🎯 Bowling Career</h4>

                    <p>Total Wickets: ${player.wickets}</p>
                    <p>Overs Bowled: ${formatOvers(bowlingOvers)}</p>
                    <p>Runs Conceded: ${player.conceded}</p>
                    <p>Best Bowling: ${bestBowling}</p>
                    <p>Bowling Average: ${bowlingAverage}</p>
                    <p>Economy Rate: ${economy}</p>

                    <h4>⭐ All-Rounder Records</h4>

                    <p>Combined Runs and Wickets: ${player.runs + player.wickets}</p>

                    <h4>📅 Seasons Played</h4>

                    <p>${Array.from(player.seasons)
                        .map(escapeHTML)
                        .join(", ")}</p>

                </div>
            `;

        }).join("");
    }

    function escapeHTML(value) {
        return String(value).replace(/[&<>"']/g, function (char) {
            return {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"
            }[char];
        });
    }

    if (careerSearch) {
        careerSearch.addEventListener("input", function () {
            renderCareer(careerSearch.value);
        });
    }

    renderCareer("");

});
