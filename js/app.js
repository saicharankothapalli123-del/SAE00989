
document.addEventListener("DOMContentLoaded", function () {
  const teamA = document.getElementById("teamA");
  const teamB = document.getElementById("teamB");
  const matchForm = document.getElementById("matchForm");
  const message = document.getElementById("matchMessage");

  if (!teamA || !teamB || !matchForm) return;

  const teams = [
    "DCPL Warriors",
    "Royal Strikers",
    "Super Kings",
    "Thunder XI"
  ];

  teams.forEach(function (name) {
    [teamA, teamB].forEach(function (dropdown) {
      const option = document.createElement("option");
      option.value = name;
      option.textContent = name;
      dropdown.appendChild(option);
    });
  });

  matchForm.addEventListener("submit", function (event) {
    event.preventDefault();

    if (teamA.value === teamB.value) {
      message.textContent = "Please select two different teams.";
      message.style.color = "#ff7777";
      return;
    }

    message.textContent =
      "Match details are valid! Database saving is our next step.";

    message.style.color = "#55d995";
  });
});

/* DCPL JSON FILE PREVIEW */

const jsonFile = document.getElementById("jsonFile");
const previewJson = document.getElementById("previewJson");
const jsonPreview = document.getElementById("jsonPreview");
const importMessage = document.getElementById("importMessage");

let dcplImportedData = null;

if (jsonFile && previewJson) {

  previewJson.addEventListener("click", async function () {

    const file = jsonFile.files[0];

    if (!file) {
      jsonPreview.textContent = "Please select a JSON file.";
      return;
    }

    try {
      const text = await file.text();
      const data = JSON.parse(text);

      if (
        data === null ||
        typeof data !== "object" ||
        Array.isArray(data)
      ) {
        throw new Error("JSON must contain an object.");
      }

      dcplImportedData = data;

      jsonPreview.textContent =
        JSON.stringify(data, null, 2);

      importMessage.textContent =
        "JSON is valid. Preview successful.";

    } catch (error) {
      dcplImportedData = null;
      jsonPreview.textContent = "Invalid JSON file.";
      importMessage.textContent = error.message;
    }

  });

}
/* DCPL JSON EXPORT */

const dcplExportButton = document.getElementById("exportJson");

if (dcplExportButton) {
  dcplExportButton.addEventListener("click", function () {

    if (!dcplImportedData) {
      importMessage.textContent =
        "Please preview a JSON file first.";
      return;
    }

    const backupBlob = new Blob(
      [JSON.stringify(dcplImportedData, null, 2)],
      { type: "application/json" }
    );

    const backupUrl = URL.createObjectURL(backupBlob);
    const downloadLink = document.createElement("a");

    downloadLink.href = backupUrl;
    downloadLink.download = "dcpl-backup.json";

    document.body.appendChild(downloadLink);
    downloadLink.click();
    downloadLink.remove();

    URL.revokeObjectURL(backupUrl);

    importMessage.textContent = "DCPL JSON backup downloaded!";
    importMessage.style.color = "#55d995";
  });
}