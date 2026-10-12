import { expect, test } from "@playwright/test";

const destinations = ["Progression route", "Builds", "Atlas trees", "Loot filter", "Account"];
const viewports = [
  { width: 1440, height: 900 },
  { width: 900, height: 800 },
  { width: 450, height: 400 },
];

test("all primary destinations stay navigable without page overflow at desktop, minimum, and zoom-equivalent widths", async ({ page }) => {
  await page.goto("/");
  const navigation = page.getByRole("navigation", { name: "Main navigation" });

  for (const viewport of viewports) {
    await page.setViewportSize(viewport);
    for (const destination of destinations) {
      const control = navigation.getByRole("button", { name: destination });
      await control.click();
      await expect(control).toHaveAttribute("aria-current", "page");
      await expect(page.locator("#main-content .page-intro h1").first()).toBeVisible();

      const widths = await page.evaluate(() => ({
        viewport: window.innerWidth,
        document: document.documentElement.scrollWidth,
        body: document.body.scrollWidth,
        main: document.getElementById("main-content")?.scrollWidth ?? 0,
        mainClient: document.getElementById("main-content")?.clientWidth ?? 0,
      }));
      expect(widths.document, `${destination} document overflow at ${viewport.width}px`).toBeLessThanOrEqual(viewport.width);
      expect(widths.body, `${destination} body overflow at ${viewport.width}px`).toBeLessThanOrEqual(viewport.width);
      expect(widths.main, `${destination} main overflow at ${viewport.width}px`).toBeLessThanOrEqual(widths.mainClient + 1);
    }
  }
});

test("page shortcuts work globally and stay out of import fields and dialogs", async ({ page }) => {
  await page.setViewportSize({ width: 900, height: 800 });
  await page.goto("/");
  const navigation = page.getByRole("navigation", { name: "Main navigation" });

  await page.keyboard.press("Control+Shift+2");
  await expect(navigation.getByRole("button", { name: "Builds" })).toHaveAttribute("aria-current", "page");
  await page.keyboard.press("Control+Shift+3");
  await expect(navigation.getByRole("button", { name: "Atlas trees" })).toHaveAttribute("aria-current", "page");
  await page.keyboard.press("Control+Shift+4");
  await expect(navigation.getByRole("button", { name: "Loot filter" })).toHaveAttribute("aria-current", "page");
  await page.keyboard.press("Control+Shift+5");
  await expect(navigation.getByRole("button", { name: "Account" })).toHaveAttribute("aria-current", "page");
  await page.keyboard.press("Control+Shift+1");
  await expect(navigation.getByRole("button", { name: "Progression route" })).toHaveAttribute("aria-current", "page");

  const importField = page.locator("#build-import");
  await importField.focus();
  await page.keyboard.press("Control+Shift+2");
  await expect(navigation.getByRole("button", { name: "Progression route" })).toHaveAttribute("aria-current", "page");

  await importField.fill(`<?xml version="1.0"?><PathOfBuilding><Build name="Shortcut fixture" className="Witch" level="30"/><Skills/><Items/><Tree/></PathOfBuilding>`);
  await page.getByRole("button", { name: "Review import" }).click();
  await page.keyboard.press("Control+Shift+2");
  await expect(navigation.getByRole("button", { name: "Progression route" })).toHaveAttribute("aria-current", "page");
  await expect(page.getByRole("dialog", { name: "Review imported build" })).toBeVisible();
});
