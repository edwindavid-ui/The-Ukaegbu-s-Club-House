import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";

const browser = await chromium.launch({ headless: true });
const failures = [];
await mkdir("artifacts/game-worlds", { recursive: true });

const profiles = [
  { name: "iphone-xs-max", width: 414, height: 896, mobile: true },
  { name: "desktop", width: 1440, height: 900, mobile: false },
];

for (const profile of profiles) {
  const page = await browser.newPage({
    viewport: { width: profile.width, height: profile.height },
    isMobile: profile.mobile,
    hasTouch: profile.mobile,
    deviceScaleFactor: profile.mobile ? 2 : 1,
  });
  page.setDefaultTimeout(12000);
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.addInitScript(() => {
    localStorage.removeItem("ukaegbu-age-band");
    localStorage.removeItem("ukaegbu-feedback-preferences");
  });
  await page.route("**/api/auth/me", route => route.fulfill({
    status: 200,
    contentType: "application/json",
    body: JSON.stringify({ authenticated: true, user: { id: "game-ci-parent", email: "game-ci@example.invalid", role: "parent" } }),
  }));
  await page.route("**/api/progress", route => route.fulfill({
    status: 200, contentType: "application/json", body: JSON.stringify({ progress: [] }),
  }));

  await page.goto("http://127.0.0.1:4173/", { waitUntil: "domcontentloaded", timeout: 20000 });
  await page.locator(".lh-age-card").first().waitFor({ state: "visible", timeout: 20000 });
  await page.locator(".lh-age-card").first().click();
  await page.locator('.lh-app-shell[data-age-band="explorers"]').waitFor({ timeout: 15000 });
  await page.getByRole("button", { name: "Play", exact: true }).click();
  await page.locator(".world-card").first().waitFor({ state: "visible" });

  // Chess: verify the actual Three.js board, legal move targets and turn transition.
  await page.locator(".world-card.kingdom").click();
  await page.locator(".world-canvas-wrap canvas").waitFor({ state: "visible" });
  await page.getByRole("button", { name: "Two players", exact: true }).click();
  await page.locator(".world-accessible summary").filter({ hasText: "Accessible chess board" }).click();
  await page.getByRole("button", { name: "e2 p", exact: true }).click();
  await page.getByRole("button", { name: "e4 empty", exact: true }).click();
  await page.getByText("Black", { exact: true }).first().waitFor({ state: "visible" });
  await page.screenshot({ path: "artifacts/game-worlds/" + profile.name + "-chess.png", fullPage: true });
  await page.getByRole("button", { name: "New game", exact: true }).click();
  await page.getByRole("button", { name: "Return to game selection", exact: true }).click();

  // Word Workshop: select a real rack tile and place it on the centre square.
  await page.locator(".world-card.workshop").click();
  await page.locator(".world-canvas-wrap canvas").waitFor({ state: "visible" });
  await page.locator(".world-accessible summary").filter({ hasText: "Accessible board and letter tiles" }).click();
  const rackTile = page.locator(".world-rack button:not(:disabled)").first();
  await rackTile.click();
  await page.getByRole("button", { name: "Row 8, column 8, empty", exact: true }).click();
  await page.getByRole("button", { name: /^Row 8, column 8, [A-Z]$/ }).waitFor({ state: "visible" });
  await page.screenshot({ path: "artifacts/game-worlds/" + profile.name + "-word-workshop.png", fullPage: true });
  await page.getByRole("button", { name: "New game", exact: true }).click();
  await page.getByRole("button", { name: "Return to game selection", exact: true }).click();

  // Property City: roll, confirm a token occupies a board space, then inspect the 3D city.
  await page.locator(".world-card.property").click();
  await page.locator(".world-canvas-wrap canvas").waitFor({ state: "visible" });
  const rollButton = page.getByRole("button", { name: "Roll the dice", exact: true });
  await rollButton.click();
  // Wait for the state transition before opening the accessible board. The
  // random dice result is intentionally not asserted; only the committed move is.
  await page.waitForFunction(() => {
    const button = Array.from(document.querySelectorAll("button")).find(item => item.textContent?.trim() === "Roll the dice");
    return button instanceof HTMLButtonElement && button.disabled;
  }, null, { timeout: 6000 });
  await page.locator(".world-accessible summary").filter({ hasText: "Accessible property board" }).click();
  await page.locator(".world-property-list").waitFor({ state: "visible" });
  const occupiedSpace = page.locator('.world-property-list li[aria-label*="a player is here"]');
  await occupiedSpace.first().waitFor({ state: "visible", timeout: 6000 });
  const occupied = await occupiedSpace.count() > 0;
  if (!occupied) failures.push(profile.name + ": Property City did not mark a player on the property board after rolling.");
  await page.screenshot({ path: "artifacts/game-worlds/" + profile.name + "-property-city.png", fullPage: true });

  if (errors.length) failures.push(profile.name + ": browser errors " + errors.join("; "));
  console.log(JSON.stringify({ profile: profile.name, gameWorlds: ["chess", "word-workshop", "property-city"], browserErrors: errors }));
  await page.close();
}

await browser.close();
if (failures.length) {
  console.error("3D game-world verification failures:\n" + failures.join("\n"));
  process.exit(1);
}
console.log("3D game-world interaction verification passed on mobile and desktop browser profiles.");
