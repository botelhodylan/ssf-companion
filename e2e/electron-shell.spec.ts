import { readFileSync } from "node:fs";
import { _electron as electron } from "playwright";
import { expect, test } from "@playwright/test";

test("launches the desktop shell with its isolated preload bridge", async ({}, testInfo) => {
  const browserErrors: string[] = [];
  const electronApp = await electron.launch({
    args: [process.cwd(), `--user-data-dir=${testInfo.outputPath("isolated-profile")}`],
    env: { ...process.env, VITE_DEV_SERVER_URL: "http://127.0.0.1:4173" },
  });

  try {
    const page = await electronApp.firstWindow();
    page.on("pageerror", (error) => browserErrors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") browserErrors.push(message.text());
    });

    await expect(page).toHaveTitle(/SSF Companion/);
    await expect(page.getByRole("heading", { name: "Plan a Path of Exile 1 SSF route" })).toBeVisible();
    const appVersion = await page.evaluate(async () => {
      const desktop = (window as Window & { ssfDesktop?: { getAppVersion: () => Promise<string> } }).ssfDesktop;
      return desktop?.getAppVersion() ?? null;
    });
    const packageVersion = (JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")) as { version: string }).version;
    expect(appVersion).toBe(packageVersion);

    await page.setViewportSize({ width: 900, height: 800 });
    const importField = page.locator("#build-import");
    await importField.fill("This is not a Path of Building export");
    await page.getByRole("button", { name: "Review import" }).click();
    await expect(page.getByRole("alert")).toContainText("Copy the full code and try again");
    await expect(importField).toHaveValue("This is not a Path of Building export");

    await importField.fill(`<?xml version="1.0"?><PathOfBuilding><Build name="Electron route fixture" className="Witch" level="30"/><Skills/><Items/><Tree/></PathOfBuilding>`);
    await page.getByRole("button", { name: "Review import" }).click();
    const review = page.getByRole("dialog", { name: "Review imported build" });
    const dialogBox = await review.boundingBox();
    const confirmButton = review.getByRole("button", { name: "Choose a role to continue" });
    const confirmBox = await confirmButton.boundingBox();
    expect(dialogBox).not.toBeNull();
    expect(confirmBox).not.toBeNull();
    expect(confirmBox!.y + confirmBox!.height).toBeLessThanOrEqual(dialogBox!.y + dialogBox!.height);

    await review.getByRole("radio", { name: /ACTIVE/ }).check();
    await review.getByRole("button", { name: "Use ACTIVE this session" }).click();
    await expect(page.getByRole("heading", { name: "Progression route" })).toBeFocused();
    await expect(page.locator(".toast-message")).toContainText("Saved Electron route fixture as ACTIVE for this session");
    expect(browserErrors).toEqual([]);
  } finally {
    await electronApp.close();
  }
});
