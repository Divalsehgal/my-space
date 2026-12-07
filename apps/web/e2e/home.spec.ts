import { expect, test } from "@playwright/test";

test.describe("home page", () => {
  test("renders the hero and core sections", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    for (const id of ["home", "experience", "projects", "writing", "contact"]) {
      await expect(page.locator(`#${id}`)).toBeAttached();
    }
  });

  test("keeps the About me text one tab away from the intro", async ({ page }) => {
    await page.goto("/");
    const about = page.getByRole("tab", { name: "About me" });
    await expect(page.getByRole("tab", { name: "What I do" })).toHaveAttribute("aria-selected", "true");
    await about.click();
    await expect(about).toHaveAttribute("aria-selected", "true");
    await expect(page.getByRole("tabpanel", { name: "About me" })).toBeInViewport();
  });

  test("has no horizontal overflow", async ({ page }) => {
    await page.goto("/");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(overflow).toBe(false);
  });

  test("keeps a saved dark theme across reloads (no hydration reset)", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto("/");
    await page.evaluate(() => localStorage.setItem("theme-mode", "dark"));
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    expect(errors.filter((message) => message.includes("418"))).toEqual([]);
  });

  test("the theme toggle switches and remembers the theme", async ({ page, isMobile }) => {
    await page.goto("/");
    const toggle = page.getByRole("button", { name: /Switch to (dark|light) mode/ }).first();
    if (!isMobile) {await expect(toggle).toBeVisible();}
    const before = await page.locator("html").getAttribute("data-theme");
    await toggle.click();
    await expect(page.locator("html")).not.toHaveAttribute("data-theme", before ?? "light");
    await page.reload();
    await expect(page.locator("html")).not.toHaveAttribute("data-theme", before ?? "light");
  });
});

test.describe("navigation", () => {
  test("desktop nav links scroll to their section", async ({ page, isMobile }) => {
    test.skip(isMobile, "desktop links are collapsed into the menu on mobile");
    await page.goto("/");
    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Experience" }).click();
    await expect(page.locator("#experience")).toBeInViewport({ ratio: 0.2 });
  });

  test("mobile menu opens and closes", async ({ page, isMobile }) => {
    test.skip(!isMobile, "mobile only");
    await page.goto("/");
    await page.getByRole("button", { name: "Open menu" }).click();
    await expect(page.getByRole("button", { name: "Close menu" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("button", { name: "Open menu" })).toBeVisible();
  });
});

test.describe("home sections", () => {
  test("experience and projects are plain lists with several entries", async ({ page }) => {
    await page.goto("/");
    for (const section of ["#experience", "#projects"]) {
      expect(await page.locator(`${section} li`).count()).toBeGreaterThan(1);
    }
  });

  test("each job folds its extra bullets, and opening one closes the others", async ({ page }) => {
    await page.goto("/");
    const jobs = page.locator("#experience details");
    expect(await jobs.count()).toBeGreaterThan(1);
    await jobs.nth(0).locator("summary").click();
    await expect(jobs.nth(0)).toHaveAttribute("open", "");
    await jobs.nth(1).locator("summary").click();
    await expect(jobs.nth(1)).toHaveAttribute("open", "");
    await expect(jobs.nth(0)).not.toHaveAttribute("open", "");
  });

  test("the portrait is only rendered beside the copy on wide screens", async ({ page, isMobile }) => {
    await page.goto("/");
    const portrait = page.locator("#home picture img");
    if (isMobile) {
      await expect(portrait).toBeHidden();
      // Phones keep the 1px placeholder: the real portrait is never requested.
      expect(await portrait.evaluate((img: HTMLImageElement) => img.currentSrc.startsWith("data:"))).toBe(true);
    } else {
      await expect(portrait).toBeVisible();
      await expect.poll(() => portrait.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(1);
    }
  });
});
