import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";

const browser = await chromium.launch({ headless: true });
const failures = [];
await mkdir("artifacts/responsive", { recursive: true });

for (const viewport of [
  { name: "phase-two-mobile", width: 414, height: 896, mobile: true },
  { name: "phase-two-desktop", width: 1440, height: 900, mobile: false },
]) {
  const page = await browser.newPage({
    viewport: { width: viewport.width, height: viewport.height },
    isMobile: viewport.mobile,
    hasTouch: viewport.mobile,
    deviceScaleFactor: viewport.mobile ? 2 : 1,
  });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.route("**/api/auth/me", route => route.fulfill({
    status: 200,
    contentType: "application/json",
    body: JSON.stringify({
      authenticated: true,
      user: { id: "phase-two-qa-parent", email: "qa@example.test", role: "parent" },
    }),
  }));

  await page.goto("http://127.0.0.1:4173/", { waitUntil: "networkidle", timeout: 45000 });
  await page.waitForSelector(".nc-age-options button", { timeout: 15000 });
  await page.locator(".nc-age-options button").nth(0).click();
  await page.waitForSelector('.nc-app[data-age-band="explorers"]');
  await page.getByRole("heading", { name: /discover today/i }).waitFor();
  await page.screenshot({ path: `artifacts/responsive/${viewport.name}-explorers-home.png`, fullPage: true });

  const nav = page.locator(".nc-quick-nav-panel");
  await nav.getByRole("button", { name: "Discover" }).click();
  await page.getByRole("heading", { name: "What shall we explore?" }).waitFor();
  await page.screenshot({ path: `artifacts/responsive/${viewport.name}-explorers-discover.png`, fullPage: true });

  await nav.getByRole("button", { name: "Games" }).click();
  await page.getByRole("heading", { name: "Play, notice and learn." }).waitFor();
  await nav.getByRole("button", { name: "Ask" }).click();
  await page.getByRole("heading", { name: "What would you like to find out?" }).waitFor();

  await page.locator(".nc-age-switch").click();
  await page.locator(".nc-age-options button").nth(1).click();
  await page.waitForSelector('.nc-app[data-age-band="innovators"]');
  await page.getByRole("heading", { name: "What will you make possible?" }).waitFor();
  await page.screenshot({ path: `artifacts/responsive/${viewport.name}-innovators-home.png`, fullPage: true });

  await nav.getByRole("button", { name: "Discover" }).click();
  await page.getByRole("heading", { name: "Choose a question worth investigating." }).waitFor();
  await nav.getByRole("button", { name: "Games" }).click();
  await page.getByRole("heading", { name: "Think ahead. Make a move. Learn from it." }).waitFor();
  await nav.getByRole("button", { name: "Ask" }).click();
  await page.getByRole("heading", { name: "What are you curious enough to investigate?" }).waitFor();

  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    document: document.documentElement.scrollWidth,
    body: document.body.scrollWidth,
    ageBand: document.querySelector(".nc-app")?.getAttribute("data-age-band"),
    page: document.querySelector(".nc-app")?.getAttribute("data-page"),
  }));
  if (dimensions.document > dimensions.viewport + 1 || dimensions.body > dimensions.viewport + 1) {
    failures.push(`${viewport.name}: horizontal overflow ${dimensions.document}/${dimensions.viewport}`);
  }
  if (dimensions.ageBand !== "innovators" || dimensions.page !== "ask") {
    failures.push(`${viewport.name}: age-aware navigation state was not preserved: ${JSON.stringify(dimensions)}`);
  }
  if (errors.length) failures.push(`${viewport.name}: browser errors: ${errors.join("; ")}`);
  console.log(JSON.stringify({ viewport: viewport.name, phaseTwoJourney: "passed", ...dimensions, errors }));
  await page.close();
}

await browser.close();
if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}
