const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { _electron: electron } = require("playwright");

const packageJson = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "package.json"), "utf8"));
const executablePath = path.join(process.cwd(), "release", "win-unpacked", "SSF Companion.exe");
const isolatedProfilePath = path.join(process.cwd(), "test-results", "packaged-electron-profile");

async function main() {
  assert.ok(fs.existsSync(executablePath), `Packaged app not found: ${executablePath}. Run pnpm package:win first (version ${packageJson.version}).`);

  const errors = [];
  const app = await electron.launch({
    executablePath,
    args: [`--user-data-dir=${isolatedProfilePath}`],
    timeout: 120_000,
  });

  try {
    const page = await app.firstWindow();
    page.setDefaultTimeout(15_000);
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });

    await page.getByRole("heading", { name: "Plan a Path of Exile 1 SSF route" }).waitFor({ state: "visible" });
    await page.setViewportSize({ width: 900, height: 800 });
    const importField = page.locator("#build-import");
    await importField.fill("This is not a Path of Building export");
    await page.getByRole("button", { name: "Review import" }).click();
    await page.getByRole("alert").getByText("Copy the full code and try again").waitFor({ state: "visible" });
    assert.equal(await importField.inputValue(), "This is not a Path of Building export");

    await importField.fill(`<?xml version="1.0"?><PathOfBuilding><Build name="Portable route fixture" className="Witch" level="30"/><Skills/><Items/><Tree/></PathOfBuilding>`);
    await page.getByRole("button", { name: "Review import" }).click();
    const review = page.getByRole("dialog", { name: "Review imported build" });
    assert.equal(await review.locator("input[name='pending-build-role']:checked").count(), 0);
    const dialogBox = await review.boundingBox();
    const confirmBox = await review.getByRole("button", { name: "Choose a role to continue" }).boundingBox();
    assert.ok(dialogBox && confirmBox, "Role review and its confirmation action should be visible.");
    assert.ok(confirmBox.y + confirmBox.height <= dialogBox.y + dialogBox.height, "The full confirmation action must remain inside the dialog.");

    await review.getByRole("radio", { name: /ACTIVE/ }).check();
    await review.getByRole("button", { name: "Use ACTIVE this session" }).click();
    await page.getByRole("heading", { name: "Progression route" }).waitFor({ state: "visible" });
    await page.locator(".toast-message").getByText("Saved Portable route fixture as ACTIVE for this session").waitFor({ state: "visible" });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true, "The route should not create horizontal overflow at the tested width.");
    assert.deepEqual(errors, []);
  } finally {
    await app.close();
  }

  process.stdout.write("Packaged Electron import, recovery, role-review, and route smoke checks passed.\n");
}

main().catch((error) => {
  process.stderr.write(`${error.stack || error}\n`);
  process.exitCode = 1;
});
