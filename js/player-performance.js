
document.addEventListener("DOMContentLoaded", function () {

    const form = document.getElementById("performanceForm");
    const matchSelect = document.getElementById("performanceMatch");
    const message = document.getElementById("performanceMessage");

    const teamAHeading = document.getElementById("performanceTeamA");
    const teamBHeading = document.getElementById("performanceTeamB");

    if (!form || !matchSelect) return;

    function loadData(key) {
        try {
            const data = JSON.parse(localStorage.getItem(key) || "[]");
            return Array.isArray(data) ? data : [];
        } catch (error) {
            return [];
        }
    }

    let matches = loadData("dcplMatches");
    let scores = loadData("dcplScores");
    let performances = loadData("dcplPlayerPerformances");

    function savePerformances() {
        try {
            localStorage.setItem(
                "dcplPlayerPerformances",
                JSON.stringify(performances)
            );
            return true;
        } catch (error) {
            return false;
        }
    }

    function loadCompletedMatches() {
        matchSelect.innerHTML = '<option value="">Select Match</option>';

        matches.forEach(function (match) {
            if (match.status !== "Completed") return;

            const score = scores.find(function (item) {
                return String(item.matchId) === String(match.id);
            });

            if (!score) return;

            const option = document.createElement("option");
            option.value = match.id;
            option.textContent =
                match.teamAName + " vs " + match.teamBName +
                " - " + (match.date || "");

            matchSelect.appendChild(option);
        });

        if (matchSelect.options.length === 1) {
            const option = document.createElement("option");
            option.disabled = true;
            option.textContent = "No completed matches available";
            matchSelect.appendChild(option);
        }
    }

    // Automatically update team player names.
    matchSelect.addEventListener("change", function () {
        const selectedMatch = matches.find(function (match) {
            return String(match.id) === String(matchSelect.value);
        });

        if (!selectedMatch) {
            if (teamAHeading) {
                teamAHeading.textContent = "First Team Player";
            }

            if (teamBHeading) {
                teamBHeading.textContent = "Second Team Player";
            }

            return;
        }

        if (teamAHeading) {
            teamAHeading.textContent = selectedMatch.teamAName + " Player";
        }

        if (teamBHeading) {
            teamBHeading.textContent = selectedMatch.teamBName + " Player";
        }
    });

    function getNumber(id) {
        return Number(document.getElementById(id).value);
    }

    function validOvers(value) {
        if (!Number.isFinite(value) || value < 0 || value > 20) {
            return false;
        }

        const balls = Math.round(value * 10) % 10;
        return balls >= 0 && balls <= 5;
    }

    function oversToBalls(value) {
        const wholeOvers = Math.floor(value);
        const extraBalls = Math.round((value - wholeOvers) * 10);
        return wholeOvers * 6 + extraBalls;
    }

    form.addEventListener("submit", function (event) {
        event.preventDefault();

        const matchId = matchSelect.value;

        const match = matches.find(function (item) {
            return String(item.id) === String(matchId);
        });

        if (!match) {
            message.textContent = "Please select a completed match.";
            return;
        }

        const score = scores.find(function (item) {
            return String(item.matchId) === String(match.id);
        });

        if (!score) {
            message.textContent = "Match score not found.";
            return;
        }

        const runsA = getNumber("playerRunsA");
        const ballsA = getNumber("playerBallsA");
        const oversA = getNumber("playerOversA");
        const concededA = getNumber("playerConcededA");
        const wicketsA = getNumber("playerWicketsA");

        const runsB = getNumber("playerRunsB");
        const ballsB = getNumber("playerBallsB");
        const oversB = getNumber("playerOversB");
        const concededB = getNumber("playerConcededB");
        const wicketsB = getNumber("playerWicketsB");

        const values = [
            runsA, ballsA, oversA, concededA, wicketsA,
            runsB, ballsB, oversB, concededB, wicketsB
        ];

        if (values.some(function (value) {
            return !Number.isFinite(value) || value < 0;
        })) {
            message.textContent = "Enter valid performance numbers.";
            return;
        }

        if (
            !Number.isInteger(runsA) ||
            !Number.isInteger(ballsA) ||
            !Number.isInteger(concededA) ||
            !Number.isInteger(wicketsA) ||
            !Number.isInteger(runsB) ||
            !Number.isInteger(ballsB) ||
            !Number.isInteger(concededB) ||
            !Number.isInteger(wicketsB) ||
            !validOvers(oversA) ||
            !validOvers(oversB) ||
            wicketsA > 10 ||
            wicketsB > 10
        ) {
            message.textContent = "Check runs, balls, overs and wickets.";
            return;
        }

        if (
            runsA > Number(score.runsA) ||
            runsB > Number(score.runsB)
        ) {
            message.textContent =
                "Player runs cannot exceed the team's total runs.";
            return;
        }

        const performance = {
            id: "performance-" + match.id,
            matchId: match.id,
            seasonId: match.seasonId || score.seasonId || "",

            teamAName: match.teamAName,
            playerAName: match.teamAName,
            runsA: runsA,
            ballsA: ballsA,
            oversA: oversA,
            bowlingBallsA: oversToBalls(oversA),
            concededA: concededA,
            wicketsA: wicketsA,

            teamBName: match.teamBName,
            playerBName: match.teamBName,
            runsB: runsB,
            ballsB: ballsB,
            oversB: oversB,
            bowlingBallsB: oversToBalls(oversB),
            concededB: concededB,
            wicketsB: wicketsB
        };

        const oldIndex = performances.findIndex(function (item) {
            return String(item.matchId) === String(match.id);
        });

        if (oldIndex >= 0) {
            performances[oldIndex] = performance;
        } else {
            performances.push(performance);
        }

        if (!savePerformances()) {
            message.textContent = "Unable to save performance data.";
            return;
        }

        form.reset();

        if (teamAHeading) {
            teamAHeading.textContent = "First Team Player";
        }

        if (teamBHeading) {
            teamBHeading.textContent = "Second Team Player";
        }

        message.textContent = "Player performance saved successfully!";
    });

    loadCompletedMatches();

});
