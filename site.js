for (const opener of document.querySelectorAll("[data-dialog]")) {
  const dialog = document.getElementById(opener.dataset.dialog);
  opener.addEventListener("click", () => {
    dialog.showModal();
    dialog.scrollTop = 0;
  });
}

for (const dialog of document.querySelectorAll("dialog")) {
  dialog.addEventListener("close", () =>
    dialog.querySelector("video")?.pause(),
  );
  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    )
      dialog.close();
  });
}

const verify = document.getElementById("verify");
const filePicker = document.getElementById("check-file");
const report = document.getElementById("result");
const expected = document.getElementById("expected");
const selector = document.getElementById("release-name");
let generation = 0;
function selectRelease() {
  generation++;
  expected.textContent = document
    .getElementById(selector.value)
    .querySelector("code")
    .textContent.trim();
  report.textContent = "";
  filePicker.value = "";
  verify.querySelector("details").open = false;
}
selector.addEventListener("change", selectRelease);
for (const trigger of document.querySelectorAll(".help")) {
  trigger.addEventListener("click", () => {
    const parent = trigger.closest("dialog");
    parent?.querySelector("video")?.pause();
    selector.value = parent?.id || "files";
    selectRelease();
    verify.showModal();
    verify.scrollTop = 0;
  });
}
verify.addEventListener("close", () => {
  generation++;
  filePicker.value = "";
});

filePicker.addEventListener("change", async () => {
  const file = filePicker.files[0];
  if (!file) return;
  const id = ++generation;
  report.classList.remove("match");
  if (file.size > 4096 * 1024) {
    report.textContent =
      "File too large to match this release. Check the selected app.";
    return;
  }
  report.textContent = "Checking file…";
  try {
    const digest = await crypto.subtle.digest(
      "SHA-256",
      await file.arrayBuffer(),
    );
    const hash = Array.from(new Uint8Array(digest), (b) =>
      b.toString(16).padStart(2, "0"),
    ).join("");
    if (id !== generation) return;
    const match = hash === expected.textContent;
    report.classList.toggle("match", match);
    report.textContent = match
      ? "The file matches this exact release."
      : "The file does not match this release. Check the app and version before continuing.";
  } catch {
    if (id === generation)
      report.textContent =
        "Unable to read that file. See the FAQ for manual checks.";
  }
});
