import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";

const browser = await chromium.launch({ headless: true });
const failures = [];
await mkdir("artifacts/responsive", { recursive: true });

const devices = [
  { name: "iphone-se", width: 375, height: 667, mobile: true },
  { name: "iphone-standard", width: 390, height: 844, mobile: true },
  { name: "iphone-xs-max", width: 414, height: 896, mobile: true },
  { name: "android-compact", width: 360, height: 800, mobile: true },
  { name: "android-large", width: 412, height: 915, mobile: true },
  { name: "ipad-portrait", width: 768, height: 1024, mobile: true },
  { name: "ipad-landscape", width: 1024, height: 768, mobile: true },
  { name: "laptop", width: 1280, height: 800, mobile: false },
  { name: "desktop", width: 1440, height: 900, mobile: false },
  { name: "wide-desktop", width: 1920, height: 1080, mobile: false },
];

for (const device of devices) {
  const page = await browser.newPage({
    viewport: { width: device.width, height: device.height },
    isMobile: device.mobile,
    hasTouch: device.mobile,
    deviceScaleFactor: device.mobile ? 2 : 1,
  });
  page.setDefaultTimeout(10000);
  console.log("Starting viewport profile: " + device.name + " (" + device.width + "x" + device.height + ")");
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.addInitScript(() => {
    localStorage.removeItem("ukaegbu-age-band");
    localStorage.removeItem("ukaegbu-feedback-preferences");
    try { Object.defineProperty(navigator, "vibrate", { configurable: true, value: undefined }); } catch {}
  });
  // Register the authenticated test session before the first navigation. AuthPanel
  // restores the session on mount; adding this route after navigation causes a race.
  await page.route("**/api/auth/me", route => route.fulfill({
    status: 200,
    contentType: "application/json",
    body: JSON.stringify({ authenticated: true, user: { id: "responsive-ci-parent", email: "responsive-ci@example.invalid", role: "parent" } }),
  }));
  await page.route("**/api/progress", route => route.fulfill({
    status: 200, contentType: "application/json", body: JSON.stringify({ progress: [] }),
  }));

  await page.goto("http://127.0.0.1:4173/", { waitUntil: "domcontentloaded", timeout: 20000 });
  await page.locator(".lh-age-card").first().waitFor({ state: "visible", timeout: 20000 });
  const landingAppearance = page.getByRole("button", { name: "Appearance settings" }).first();
  await landingAppearance.waitFor({ state: "visible", timeout: 10000 });
  await landingAppearance.click();
  const landingPanel = page.locator("#lh-appearance-popover");
  await landingPanel.waitFor({ state: "visible" });
  const landingBounds = await landingPanel.boundingBox();
  if (!landingBounds || landingBounds.x < 0 || landingBounds.y < 0 ||
      landingBounds.x + landingBounds.width > device.width + 1 ||
      landingBounds.y + landingBounds.height > device.height + 1) {
    failures.push(device.name + ": age-selection appearance panel is outside the viewport: " + JSON.stringify(landingBounds));
  }
  await landingPanel.getByLabel("Text size").selectOption("large");
  await landingPanel.getByLabel("Text size").selectOption("standard");
  await landingPanel.getByLabel("Colour theme").selectOption("dark");
  if (await page.locator("html").getAttribute("data-clubhouse-theme") !== "dark") failures.push(device.name + ": dark theme did not apply on age selection");
  await page.screenshot({ path: "artifacts/responsive/" + device.name + "-age-selection.png", fullPage: true });
  await landingPanel.getByLabel("Colour theme").selectOption("warm");
  await landingPanel.locator(".lh-appearance-close").click();

  await page.locator(".lh-age-card").first().click();
  await page.locator('.lh-app-shell[data-age-band="explorers"]').waitFor({ timeout: 20000 });
  await page.getByRole("heading", { name: /curiosity has no edges/i }).waitFor({ timeout: 15000 });
  const heroCopy = await page.locator(".lh-home-copy > p").innerText();
  if (heroCopy.trim() !== "Follow the questions that make you wonder. Explore clear explanations, stories, nature and playful experiments at your own pace.") failures.push(device.name + ": home hero copy does not match the approved curiosity text");
  const entryScene = page.locator(".nc-entry-3d-home");
  await entryScene.waitFor({ state: "visible", timeout: 15000 });
  const entryLayout = await page.evaluate(() => {
    const host = document.querySelector(".nc-entry-3d-home");
    const wordNodes = Array.from(host?.querySelectorAll(".nc-entry-word") || []);
    const hostRect = host?.getBoundingClientRect();
    const words = wordNodes.map(node => {
      const rect = node.getBoundingClientRect();
      return { text: node.textContent, left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom };
    });
    const copyNodes = [".lh-home-copy h1", ".lh-home-copy > p", ".lh-hero-actions", ".lh-hero-footnote"]
      .map(selector => document.querySelector(selector))
      .filter(Boolean);
    const copyRects = copyNodes.map(node => {
      const rect = node.getBoundingClientRect();
      return { selector: node.tagName.toLowerCase(), top: rect.top, bottom: rect.bottom };
    });
    const overlaps = [];
    for (let i = 0; i < copyRects.length; i++) {
      for (let j = i + 1; j < copyRects.length; j++) {
        if (copyRects[i].bottom > copyRects[j].top + 1 && copyRects[j].bottom > copyRects[i].top + 1) overlaps.push([i, j]);
      }
    }
    return {
      host: hostRect ? { left: hostRect.left, right: hostRect.right, top: hostRect.top, bottom: hostRect.bottom } : null,
      words,
      copyRects,
      overlaps,
      canvasCount: host?.querySelectorAll("canvas").length || 0,
      fallbackCount: host?.querySelectorAll(".nc-entry-static-fallback").length || 0,
    };
  });
  if (!entryLayout.host || entryLayout.words.length !== 6) {
    failures.push(device.name + ": the animated book scene or its six kinetic labels are missing");
  } else if (entryLayout.words.some(word => word.left < entryLayout.host.left - 1 || word.right > entryLayout.host.right + 1 || word.top < entryLayout.host.top - 1 || word.bottom > entryLayout.host.bottom + 1)) {
    failures.push(device.name + ": kinetic book labels escape their scene bounds: " + JSON.stringify(entryLayout.words));
  }
  if (entryLayout.overlaps.length) failures.push(device.name + ": home hero text blocks overlap: " + JSON.stringify(entryLayout.copyRects));
  if (!entryLayout.canvasCount && !entryLayout.fallbackCount) failures.push(device.name + ": the 3D book scene has neither a WebGL canvas nor its accessible fallback");
  await entryScene.evaluate(host => {
    const rect = host.getBoundingClientRect();
    host.dispatchEvent(new PointerEvent("pointermove", { bubbles: true, clientX: rect.left + rect.width * .8, clientY: rect.top + rect.height * .3, pointerType: "mouse" }));
  });
  const pointerShift = await entryScene.locator(".nc-entry-word").first().evaluate(el => getComputedStyle(el).getPropertyValue("--entry-word-x").trim());
  if (!pointerShift || pointerShift === "0px") failures.push(device.name + ": book labels did not respond to pointer interaction");
  await entryScene.evaluate(host => host.dispatchEvent(new PointerEvent("pointerleave", { bubbles: true, pointerType: "mouse" })));

  const homeAppearance = page.getByRole("button", { name: "Appearance settings" }).first();
  await homeAppearance.waitFor({ state: "visible", timeout: 10000 });
  await homeAppearance.click();
  const homePanel = page.locator("#lh-appearance-popover");
  await homePanel.waitFor({ state: "visible" });
  const homeBounds = await homePanel.boundingBox();
  if (!homeBounds || homeBounds.x < 0 || homeBounds.y < 0 ||
      homeBounds.x + homeBounds.width > device.width + 1 ||
      homeBounds.y + homeBounds.height > device.height + 1) {
    failures.push(device.name + ": home appearance panel is outside the viewport: " + JSON.stringify(homeBounds));
  }
  await homePanel.getByLabel("Text size").selectOption("large");
  const largeFont = await page.evaluate(() => getComputedStyle(document.documentElement).fontSize);
  if (!largeFont || Number.parseFloat(largeFont) <= 16) failures.push(device.name + ": large text scale did not apply (" + largeFont + ")");
  await homePanel.getByLabel("Text size").selectOption("standard");
  await homePanel.locator(".lh-appearance-close").click();

  const rail = page.locator(".lh-featured-topics .lh-smooothy-viewport");
  if (await rail.count()) {
    await rail.scrollIntoViewIfNeeded();
    const metrics = await rail.evaluate(el => ({
      client: el.clientWidth,
      scroll: el.scrollWidth,
      snap: getComputedStyle(el).scrollSnapType,
      overflowX: getComputedStyle(el).overflowX,
    }));
    if (metrics.scroll <= metrics.client + 2) failures.push(device.name + ": discovery rail has no horizontal travel");
    if (device.mobile && (!metrics.snap.includes("x") || metrics.overflowX !== "auto")) {
      failures.push(device.name + ": touch discovery rail lacks native horizontal snap scrolling: " + JSON.stringify(metrics));
    }
    if (device.mobile) {
      await rail.evaluate(el => { el.style.scrollBehavior = "auto"; el.scrollLeft = el.scrollWidth; });
      await page.waitForTimeout(120);
      const atEnd = await rail.evaluate(el => el.scrollLeft + el.clientWidth >= el.scrollWidth - 3);
      await rail.evaluate(el => el.scrollTo({ left: 0, top: 0, behavior: "instant" }));
      await page.waitForTimeout(120);
      const atStart = await rail.evaluate(el => el.scrollLeft <= 5);
      if (!atEnd || !atStart) failures.push(device.name + ": discovery rail did not reliably travel both directions (end=" + atEnd + ", start=" + atStart + ")");
    }
    await page.screenshot({ path: "artifacts/responsive/" + device.name + "-discoveries.png", fullPage: true });
  } else {
    failures.push(device.name + ": featured discovery rail is missing");
  }

  const projectExpand = page.locator(".nc-phase-three-expand").first();
  if (await projectExpand.count()) {
    await projectExpand.scrollIntoViewIfNeeded();
    await projectExpand.click();
    const bounds = await page.locator(".nc-phase-three-detail").first().evaluate(el => {
      const bubble = el.getBoundingClientRect();
      const copy = el.querySelector(".nc-phase-three-step-copy")?.getBoundingClientRect();
      return {
        bubbleLeft: bubble.left, bubbleRight: bubble.right,
        copyLeft: copy?.left ?? bubble.left, copyRight: copy?.right ?? bubble.right,
        scrollWidth: el.scrollWidth, clientWidth: el.clientWidth,
      };
    });
    if (bounds.copyLeft < bounds.bubbleLeft - 1 || bounds.copyRight > bounds.bubbleRight + 1 ||
        bounds.scrollWidth > bounds.clientWidth + 1) {
      failures.push(device.name + ": expanded mini-adventure copy escapes its bubble: " + JSON.stringify(bounds));
    }
    await page.screenshot({ path: "artifacts/responsive/" + device.name + "-guided-project.png", fullPage: true });
  } else {
    failures.push(device.name + ": guided mini-adventure expansion control is missing");
  }

  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    document: document.documentElement.scrollWidth,
    body: document.body.scrollWidth,
  }));
  if (dimensions.document > dimensions.viewport + 1 || dimensions.body > dimensions.viewport + 1) {
    failures.push(device.name + ": page horizontal overflow " + JSON.stringify(dimensions));
  }

  // Revisit as a signed-out parent and verify the full-page login composition.
  await page.unroute("**/api/auth/me");
  await page.route("**/api/auth/me", route => route.fulfill({
    status: 200,
    contentType: "application/json",
    body: JSON.stringify({ authenticated: false, user: null }),
  }));
  await page.goto("http://127.0.0.1:4173/", { waitUntil: "domcontentloaded", timeout: 20000 });
  await page.locator(".nc-auth-fullpage").waitFor({ state: "visible", timeout: 20000 });
  await page.locator(".nc-entry-3d-login").waitFor({ state: "visible", timeout: 15000 });
  const loginLayout = await page.evaluate(() => {
    const story = document.querySelector(".nc-auth-story");
    const host = document.querySelector(".nc-entry-3d-login");
    const hostRect = host?.getBoundingClientRect();
    const words = Array.from(host?.querySelectorAll(".nc-entry-word") || []).map(node => {
      const rect = node.getBoundingClientRect();
      return { left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom };
    });
    const textNodes = [".nc-auth-story h1", ".nc-auth-story > p:not(.nc-eyebrow)", ".nc-auth-story-image", ".nc-auth-story-gallery", ".nc-entry-orbits", ".nc-auth-story ul"]
      .map(selector => story?.querySelector(selector))
      .filter(Boolean);
    const rects = textNodes.map(node => {
      const rect = node.getBoundingClientRect();
      return { top: rect.top, bottom: rect.bottom };
    });
    const overlaps = [];
    for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++) {
      if (rects[i].bottom > rects[j].top + 1 && rects[j].bottom > rects[i].top + 1) overlaps.push([i, j]);
    }
    return {
      storyWidth: story?.scrollWidth || 0,
      storyClientWidth: story?.clientWidth || 0,
      host: hostRect ? { left: hostRect.left, right: hostRect.right, top: hostRect.top, bottom: hostRect.bottom } : null,
      words,
      overlaps,
    };
  });
  if (loginLayout.storyWidth > loginLayout.storyClientWidth + 1) failures.push(device.name + ": login story has horizontal text overflow");
  if (loginLayout.overlaps.length) failures.push(device.name + ": login story text sections overlap: " + JSON.stringify(loginLayout.overlaps));
  if (!loginLayout.host || loginLayout.words.length !== 6 || loginLayout.words.some(word => word.left < loginLayout.host.left - 1 || word.right > loginLayout.host.right + 1 || word.top < loginLayout.host.top - 1 || word.bottom > loginLayout.host.bottom + 1)) {
    failures.push(device.name + ": login book labels are missing or escape their scene bounds");
  }
  await page.screenshot({ path: "artifacts/responsive/" + device.name + "-parent-login.png", fullPage: true });

  if (errors.length) failures.push(device.name + ": browser errors " + errors.join("; "));
  console.log(JSON.stringify({ device: device.name, ...dimensions, browserErrors: errors }));
  await page.close();
}

await browser.close();
if (failures.length) {
  console.error("Responsive verification failures:\n" + failures.join("\n"));
  process.exit(1);
}
console.log("Responsive verification passed on all 10 simulated viewport profiles.");
