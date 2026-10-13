import { expect, test } from "@playwright/test";

test("fresh launch makes build import primary and keeps profile setup optional", async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 900, height: 700 });
  await page.goto("/");

  await expect(page.getByRole("navigation", { name: "Main navigation" }).getByRole("button", { name: "Progression route" })).toHaveAttribute("aria-current", "page");
  await expect(page.getByRole("heading", { name: "Plan a Path of Exile 1 SSF route" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Add a build or guide" })).toBeVisible();
  await expect(page.locator(".route-version-stack")).toContainText("Route rules · v1.16.0");
  await expect(page.locator(".route-version-stack")).toContainText("Guide data · patch not supplied");
  await expect(page.getByRole("main")).toContainText("Path of Exile");
  const exampleRoute = page.getByRole("region", { name: "Illustrative route preview for Demo: Winter Orb Elementalist" });
  await expect(exampleRoute).toContainText("Demo build");
  await expect(exampleRoute).toContainText("Demo: Winter Orb Elementalist");
  await expect(exampleRoute.getByRole("listitem")).toHaveCount(3);
  await expect(page.getByRole("main")).toContainText("Path of Exile 1");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(900);
  await page.screenshot({ path: testInfo.outputPath("first-run-900.png") });
  const skipLink = page.getByRole("link", { name: "Skip to main content" });
  await expect(skipLink).toHaveAttribute("href", "#main-content");
  await page.keyboard.press("Tab");
  await expect(skipLink).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();
  await expect(page.getByText("Build import works without them.")).toBeVisible();
  await expect(page.locator("#league-select")).toHaveCount(0);
  await expect(page.getByRole("region", { name: "Build and guide import" })).toBeVisible();
  await expect(page.getByLabel("Build or guide link")).toBeVisible();
  await expect(page.getByRole("region", { name: "Build and guide import" }).getByRole("button", { name: "Review import" })).toBeVisible();
  await expect(page.getByRole("region", { name: "Build and guide import" }).getByRole("button", { name: "Review import" })).toBeDisabled();
  await expect(exampleRoute).toContainText("Example only. These steps are not based on your build.");
  await expect(exampleRoute.getByRole("button", { name: "Import your build" })).toHaveCount(0);

  await exampleRoute.getByRole("button", { name: "Add a build or guide" }).click();
  await expect(page.locator("#build-import")).toBeFocused();
  await page.locator("#build-import").fill("<?xml version=\"1.0\"?><PathOfBuilding><Build name=\"Enabled import\" className=\"Witch\" level=\"30\"/><Skills/><Items/><Tree/></PathOfBuilding>");
  await expect(page.getByRole("region", { name: "Build and guide import" }).getByRole("button", { name: "Review import" })).toBeEnabled();
  await page.locator("#build-import").fill("   ");
  await expect(page.getByRole("region", { name: "Build and guide import" }).getByRole("button", { name: "Review import" })).toBeDisabled();

  await page.getByText("Optional account sync", { exact: true }).click();
  await page.getByRole("button", { name: "Learn about optional account sync" }).click();
  const connectionDialog = page.getByRole("dialog", { name: "PoE account sync" });
  await expect(connectionDialog).toContainText("does not have an approved GGG OAuth client yet");
  await expect(connectionDialog).toContainText("Build planning does not require an account connection");
  const closeDialog = connectionDialog.getByRole("button", { name: "Close dialog" });
  await expect(closeDialog).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(connectionDialog.getByRole("link", { name: "Read GGG developer docs" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(closeDialog).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(connectionDialog).toBeHidden();
  await expect(page.getByRole("button", { name: "Learn about optional account sync" })).toBeFocused();

  await page.getByRole("button", { name: "Set up local profile" }).click();
  await page.locator("#league-select").focus();
  await page.locator("#league-select").selectOption("__create");
  const leagueDialog = page.getByRole("dialog", { name: "Add a local league" });
  await leagueDialog.getByLabel("League name").fill("Local route test");
  await leagueDialog.getByRole("button", { name: "Add league" }).click();
  await expect(page.locator("#league-select")).toHaveValue(/league-/);
  await expect(page.locator("#character-select")).toBeEnabled();
  await expect(page.locator("#league-select")).toBeFocused();
  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("button", { name: "Progression route" }).click();
  await page.locator(".route-guidance summary").click();
  await expect(page.locator(".route-guidance-details")).toContainText("What a build can tell you");
  await expect(page.locator(".route-guidance-details")).toContainText("It does not check the live game version.");
  await expect(page.locator(".route-guidance-details")).toContainText("not a complete leveling guide");
});

test("navigation announces the new page without moving focus from the navigation control", async ({ page }) => {
  await page.goto("/");

  const buildsLink = page.getByRole("navigation", { name: "Main navigation" }).getByRole("button", { name: "Builds" });
  await buildsLink.focus();
  await page.keyboard.press("Enter");

  await expect(page.getByRole("heading", { name: "Builds", exact: true })).toBeVisible();
  await expect(page.getByRole("status").filter({ hasText: "Builds page opened" })).toBeAttached();
  await expect(buildsLink).toBeFocused();
});

test("local profile setup explains the league-first character flow", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Set up local profile" }).click();

  await expect(page.getByRole("heading", { name: "Account & local data" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Account & local data" }).locator(".."))
    .toContainText("Create a league first, then add a character");
  await expect(page.locator("#league-select")).toBeEnabled();
  await expect(page.locator("#character-select")).toBeDisabled();
});

test("empty route keeps its example preview after a league is created", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Set up local profile" }).click();
  await page.locator("#league-select").selectOption("__create");

  const leagueDialog = page.getByRole("dialog", { name: "Add a local league" });
  await leagueDialog.getByLabel("League name").fill("Route preview league");
  await leagueDialog.getByRole("button", { name: "Add league" }).click();

  await expect(page.locator("#character-select")).toBeEnabled();
  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("button", { name: "Progression route" }).click();
  const exampleRoute = page.getByRole("region", { name: "Illustrative route preview for Demo: Winter Orb Elementalist" });
  await expect(exampleRoute).toBeVisible();
  await expect(exampleRoute).toContainText("Demo: Winter Orb Elementalist");
  await expect(page.getByRole("region", { name: "Build and guide import" })).toBeVisible();
  await expect(page.locator("#league-select")).toHaveCount(0);
});

test("build role is not saved until the player chooses one", async ({ page }) => {
  await page.setViewportSize({ width: 900, height: 800 });
  await page.goto("/");
  await page.locator("#build-import").fill(`<?xml version="1.0"?><PathOfBuilding><Build name="Review Role Fixture" className="Witch" level="30"/><Skills/><Items/><Tree/></PathOfBuilding>`);
  await page.getByRole("button", { name: "Review import" }).click();

  const review = page.getByRole("dialog", { name: "Review imported build" });
  await expect(review.getByRole("button", { name: "Choose a role to continue" })).toBeDisabled();
  await expect(review.locator("input[name='pending-build-role']:checked")).toHaveCount(0);
  const dialogBox = await review.boundingBox();
  const confirmBox = await review.getByRole("button", { name: "Choose a role to continue" }).boundingBox();
  expect(dialogBox).not.toBeNull();
  expect(confirmBox).not.toBeNull();
  expect(confirmBox!.y).toBeGreaterThanOrEqual(dialogBox!.y);
  expect(confirmBox!.y + confirmBox!.height).toBeLessThanOrEqual(dialogBox!.y + dialogBox!.height);
  expect(confirmBox!.y + confirmBox!.height).toBeLessThanOrEqual(800);
  await review.getByRole("radio", { name: /NEXT/ }).check();
  await expect(review).toContainText("No character is selected, so this build will stay in this session only.");
  await expect(review.getByRole("button", { name: "Use NEXT this session" })).toBeEnabled();
  await review.getByRole("button", { name: "Use NEXT this session" }).click();
  await expect(page.locator(".toast-message")).toContainText("Saved Review Role Fixture as NEXT for this session");
  await expect(page.getByRole("region", { name: "Route planning context" })).toContainText("Review Role Fixture");
});

test("first-run import and role review remain usable at a 200% zoom-equivalent width", async ({ page }) => {
  await page.setViewportSize({ width: 450, height: 400 });
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "Plan a Path of Exile 1 SSF route" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(450);

  await page.locator("#build-import").fill(`<?xml version="1.0"?><PathOfBuilding><Build name="Zoom review fixture" className="Witch" level="30"/><Skills/><Items/><Tree/></PathOfBuilding>`);
  await page.getByRole("button", { name: "Review import" }).click();
  const review = page.getByRole("dialog", { name: "Review imported build" });
  const modalContent = review.locator(".modal-content");
  const contentMetrics = await modalContent.evaluate((element) => ({ scrollHeight: element.scrollHeight, clientHeight: element.clientHeight }));
  expect(contentMetrics.scrollHeight).toBeGreaterThan(contentMetrics.clientHeight);

  const confirmButton = review.getByRole("button", { name: "Choose a role to continue" });
  const modalBox = await review.boundingBox();
  const confirmBox = await confirmButton.boundingBox();
  expect(modalBox).not.toBeNull();
  expect(confirmBox).not.toBeNull();
  expect(confirmBox!.y + confirmBox!.height).toBeLessThanOrEqual(modalBox!.y + modalBox!.height);
  await modalContent.evaluate((element) => { element.scrollTop = element.scrollHeight; });
  const confirmBoxAfterScroll = await confirmButton.boundingBox();
  expect(confirmBoxAfterScroll).not.toBeNull();
  expect(confirmBoxAfterScroll!.y + confirmBoxAfterScroll!.height).toBeLessThanOrEqual(modalBox!.y + modalBox!.height);
  expect(confirmBoxAfterScroll!.y + confirmBoxAfterScroll!.height).toBeLessThanOrEqual(400);

  await review.getByRole("radio", { name: /ACTIVE/ }).check();
  await review.getByRole("button", { name: "Use ACTIVE this session" }).click();
  await expect(page.getByRole("heading", { name: "Progression route" })).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(450);
});

test("malformed build import explains recovery and keeps the source for retry", async ({ page }) => {
  await page.goto("/");
  const input = page.locator("#build-import");
  const malformed = "This is not a Path of Building export";
  await input.fill(malformed);
  await page.getByRole("button", { name: "Review import" }).click();

  const importError = page.getByRole("alert");
  await expect(importError).toContainText("Copy the full code and try again");
  await expect(importError).toContainText("paste the exported XML");
  await expect(importError).not.toContainText("incorrect header check");
  await expect(input).toHaveValue(malformed);
  await expect(page.getByRole("button", { name: "Review import" })).toBeEnabled();

  await input.fill(`<?xml version="1.0"?><PathOfBuilding><Build name="Recovered import" className="Witch" level="30"/><Skills/><Items/><Tree/></PathOfBuilding>`);
  await page.getByRole("button", { name: "Review import" }).click();
  await expect(page.getByRole("dialog", { name: "Review imported build" })).toContainText("Recovered import");
});

test("cancelling build review preserves its source and restores focus", async ({ page }) => {
  await page.goto("/");
  const source = `<?xml version="1.0"?><PathOfBuilding><Build name="Cancel Review Fixture" className="Witch" level="30"/><Skills/><Items/><Tree/></PathOfBuilding>`;
  await page.locator("#build-import").fill(source);
  const importButton = page.getByRole("button", { name: "Review import" });
  await importButton.click();

  const review = page.getByRole("dialog", { name: "Review imported build" });
  await expect(review.getByRole("radio", { name: /ACTIVE/ })).toBeFocused();
  await review.getByRole("button", { name: "Cancel" }).click();

  await expect(review).toBeHidden();
  await expect(page.locator("#build-import")).toHaveValue(source);
  await expect(importButton).toBeFocused();
});
