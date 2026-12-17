for (const button of document.querySelectorAll("[data-dialog]")) {
  const dialog = document.getElementById(button.dataset.dialog);
  button.addEventListener("click", () => {
    dialog.showModal();
    dialog.scrollTop = 0;
  });
  dialog.addEventListener("close", () =>
    dialog.querySelector("video")?.pause(),
  );
  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (
      event.clientX < box.left ||
      event.clientX > box.right ||
      event.clientY < box.top ||
      event.clientY > box.bottom
    )
      dialog.close();
  });
}
const verify = document.getElementById("verify");
const filePicker = document.getElementById("check-file");
const report = document.getElementById("result");
const expected = document.getElementById("expected");
let generation = 0;
for (const trigger of document.querySelectorAll(".help")) {
  const section = trigger.closest("section");
  const detail = document.getElementById(
    section.querySelector("[data-dialog]").dataset.dialog,
  );
  trigger.addEventListener("click", () => {
    generation++;
    document.getElementById("release-name").textContent =
      section.querySelector("h2").textContent +
      " · " +
      section.querySelector(".heading span").textContent;
    expected.textContent = detail.querySelector("code").textContent.trim();
    report.textContent = "";
    filePicker.value = "";
    verify.querySelector("details").open = false;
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
