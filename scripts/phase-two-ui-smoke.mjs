import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";

const browser = await chromium.launch({ headless: true });
const failures = [];
await mkdir("artifacts/responsive", { recursive: true });

// Capture the actual parent login surface separately from the authenticated learning journey.
const loginPreview = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
const loginErrors = [];
loginPreview.on("pageerror", error => loginErrors.push(error.stack || error.message));
await loginPreview.route("**/api/auth/me", route => route.fulfill({
  status: 200, contentType: "application/json", body: JSON.stringify({ authenticated: false }),
}));
await loginPreview.goto("http://127.0.0.1:4173/", { waitUntil: "networkidle", timeout: 45000 });
await loginPreview.locator(".nc-auth-fullpage").waitFor({ state: "visible", timeout: 15000 });
await loginPreview.locator(".nc-entry-3d-login canvas").waitFor({ state: "attached", timeout: 15000 });
await loginPreview.waitForTimeout(900);
await loginPreview.screenshot({ path: "artifacts/responsive/login-desktop.png", fullPage: true });
if (loginErrors.length) failures.push("login: browser errors: " + loginErrors.join("; "));
await loginPreview.close();


async function waitForGameWorld(page, label) {
  const canvas = page.locator(".world-canvas-wrap canvas");
  await canvas.waitFor({ state: "visible", timeout: 20000 });
  await page.locator(".world-scene-loading").waitFor({ state: "detached", timeout: 20000 });
  const dimensions = await canvas.evaluate(el => ({ width: el.width, height: el.height }));
  if (dimensions.width < 64 || dimensions.height < 64) {
    throw new Error(label + ": 3D canvas did not initialise at a usable resolution: " + JSON.stringify(dimensions));
  }
  // Allow the first WebGL frame to paint before taking visual evidence.
  await page.waitForTimeout(500);
}

async function settleFullPage(page) {
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  const viewport = page.viewportSize()?.height || 900;
  for (let y = 0; y < height; y += Math.max(300, Math.floor(viewport * 0.72))) {
    await page.evaluate(position => window.scrollTo(0, position), y);
    await page.waitForTimeout(110);
  }
  await page.waitForFunction(() => Array.from(document.images).every(image =>
    image.loading !== "lazy" || image.complete || !image.currentSrc
  ), null, { timeout: 12000 }).catch(() => {});
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(350);
}

for (const viewport of [
  { name: "lenis-mobile", width: 414, height: 896, mobile: true },
  { name: "lenis-desktop", width: 1440, height: 900, mobile: false },
]) {
  const page = await browser.newPage({
    viewport: { width: viewport.width, height: viewport.height },
    isMobile: viewport.mobile,
    hasTouch: viewport.mobile,
    deviceScaleFactor: viewport.mobile ? 2 : 1,
  });
  await page.addInitScript(() => {
    try { Object.defineProperty(navigator, "vibrate", { configurable: true, value: undefined }); } catch {}
  });
  const errors = [];
  const tutorRequests = [];
  const progressStore = new Map();
  page.on("pageerror", error => errors.push(error.stack || error.message));
  await page.route("**/api/v1/tutor", async route => {
    tutorRequests.push(route.request().postDataJSON());
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ answer: "Here is a helpful, age-aware answer for your question." }) });
  });
  await page.route("**/api/auth/me", route => route.fulfill({
    status: 200, contentType: "application/json",
    body: JSON.stringify({ authenticated: true, user: { id: "phase-three-qa-parent", email: "qa@example.test", role: "parent" } }),
  }));
  await page.route("**/api/progress", async route => {
    if (route.request().method() === "GET") {
      await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ progress: [...progressStore.values()] }) });
      return;
    }
    const payload = route.request().postDataJSON();
    const record = { ...payload, updatedAt: Math.floor(Date.now() / 1000) };
    progressStore.set(payload.ageBand, record);
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ok: true, progress: record }) });
  });

  await page.goto("http://127.0.0.1:4173/", { waitUntil: "networkidle", timeout: 45000 });
  await page.locator(".lh-age-card").first().waitFor({ state: "visible", timeout: 15000 });
  await page.locator(".nc-entry-3d-landing canvas").waitFor({ state: "attached", timeout: 15000 });
  await page.waitForTimeout(650);
  await page.screenshot({ path: `artifacts/responsive/${viewport.name}-age-landing.png`, fullPage: true });
  const landingAppearance = page.locator(".lh-feedback-controls").getByRole("button", { name: "Appearance settings" });
  await landingAppearance.waitFor({ state: "visible" });
  await landingAppearance.click();
  const landingPrefs = page.locator("#lh-appearance-popover");
  await landingPrefs.waitFor({ state: "visible" });
  await page.screenshot({ path: `artifacts/responsive/${viewport.name}-appearance-settings.png`, fullPage: true });
  await landingPrefs.getByLabel("Colour theme").selectOption("dark");
  if (await page.locator("html").getAttribute("data-clubhouse-theme") !== "dark") failures.push(`${viewport.name}: dark theme did not apply on age landing`);
  await page.screenshot({ path: `artifacts/responsive/${viewport.name}-age-landing-dark.png`, fullPage: true });
  await landingPrefs.getByLabel("Colour theme").selectOption("warm");
  await landingPrefs.locator(".lh-appearance-close").click();
  await page.locator(".lh-age-card").nth(0).click();
  await page.waitForSelector('.lh-app-shell[data-age-band="explorers"]');
  await page.getByRole("heading", { name: /curiosity has no edges/i }).waitFor();
  await page.locator(".nc-entry-3d-home canvas").waitFor({ state: "attached", timeout: 15000 });
  const accountButton = page.locator(".lh-account-button");
  if (await accountButton.locator(".lh-account-label").innerText() !== "Account") failures.push(`${viewport.name}: authenticated account control label is unclear`);
  await accountButton.click();
  await page.getByRole("heading", { name: "Your account" }).waitFor({ timeout: 12000 });
  if (!viewport.mobile) await page.screenshot({ path: "artifacts/responsive/parent-account-panel-desktop.png", fullPage: true });
  await page.waitForFunction(() => document.querySelector(".lh-account-label")?.textContent?.trim() === "Account");
  await page.locator(".nc-auth-close").click();

  // Sound and touch preferences must be visible, independently switchable and persistent.
  const feedbackControls = page.locator(".lh-feedback-controls");
  await feedbackControls.getByRole("button", { name: "Appearance settings" }).click();
  const prefsPanel = page.locator("#lh-appearance-popover");
  await prefsPanel.getByLabel("Colour theme").selectOption("dark");
  if (await page.locator("html").getAttribute("data-clubhouse-theme") !== "dark") failures.push(`${viewport.name}: dark theme did not apply on home`);
  await page.screenshot({ path: `artifacts/responsive/${viewport.name}-explorer-home-dark.png`, fullPage: true });
  await prefsPanel.getByLabel("Colour theme").selectOption("warm");
  await prefsPanel.getByRole("button", { name: "Sound On" }).click();
  let feedbackPrefs = await page.evaluate(() => JSON.parse(localStorage.getItem("ukaegbu-feedback-preferences") || "{}"));
  if (feedbackPrefs.sound !== false) failures.push(`${viewport.name}: sound-off preference was not persisted`);
  await prefsPanel.getByRole("button", { name: "Sound Off" }).click();
  await prefsPanel.getByRole("button", { name: "Touch feedback On" }).click();
  feedbackPrefs = await page.evaluate(() => JSON.parse(localStorage.getItem("ukaegbu-feedback-preferences") || "{}"));
  if (feedbackPrefs.haptics !== false) failures.push(`${viewport.name}: touch-off preference was not persisted`);
  await prefsPanel.getByRole("button", { name: "Touch feedback Off" }).click();
  feedbackPrefs = await page.evaluate(() => JSON.parse(localStorage.getItem("ukaegbu-feedback-preferences") || "{}"));
  const touchToggle = prefsPanel.locator(".lh-feedback-preference-toggles button").nth(1);
  await page.waitForFunction(() => document.querySelector("#lh-appearance-popover .lh-feedback-preference-toggles button:nth-child(2)")?.classList.contains("lh-feedback-pulse"), null, { timeout: 1500 }).catch(() => {});
  const touchTogglePulse = await touchToggle.evaluate(element => element.classList.contains("lh-feedback-pulse"));
  if (viewport.mobile && !touchTogglePulse) failures.push(`${viewport.name}: unsupported vibration did not provide visual tactile fallback`);
  if (feedbackPrefs.sound !== true || feedbackPrefs.haptics !== true) failures.push(`${viewport.name}: sound and touch preferences did not restore independently`);
  await prefsPanel.locator(".lh-appearance-close").click();
  await settleFullPage(page);
  if (!viewport.mobile) await page.mouse.move(12, 120);
  await page.screenshot({ path: `artifacts/responsive/${viewport.name}-explorer-home.png`, fullPage: true });
  // The featured-discovery rail must have real travel in both directions on touch devices.
  const discoveryRail = page.locator(".lh-featured-topics .lh-smooothy-viewport");
  if (await discoveryRail.count()) {
    await discoveryRail.scrollIntoViewIfNeeded();
    const railMetrics = await discoveryRail.evaluate(el => ({client:el.clientWidth,scroll:el.scrollWidth,snap:getComputedStyle(el).scrollSnapType,overflowX:getComputedStyle(el).overflowX}));
    if (railMetrics.scroll <= railMetrics.client + 2) failures.push(`${viewport.name}: featured discovery rail has no horizontal travel`);
    if (viewport.mobile && (!railMetrics.snap.includes("x") || railMetrics.overflowX !== "auto")) failures.push(`${viewport.name}: touch discovery rail is missing native horizontal snap scrolling: ${JSON.stringify(railMetrics)}`);
    if (viewport.mobile) {
      await discoveryRail.evaluate(el => { el.style.scrollBehavior = "auto"; el.scrollLeft = el.scrollWidth; });
      await page.waitForTimeout(250);
      const rightEdge = await discoveryRail.evaluate(el => el.scrollLeft + el.clientWidth >= el.scrollWidth - 2);
      if (!rightEdge) failures.push(`${viewport.name}: touch rail cannot reach the final discovery moving left-to-right`);
      const resetPosition = await discoveryRail.evaluate(el => { el.scrollTo({ left: 0, top: 0, behavior: "instant" }); return el.scrollLeft; });
      await page.waitForTimeout(80);
      const leftEdge = await discoveryRail.evaluate(el => ({ atStart: el.scrollLeft <= 5, position: el.scrollLeft, max: el.scrollWidth - el.clientWidth }));
      if (!leftEdge.atStart) failures.push(`${viewport.name}: touch rail cannot return to the first discovery moving right-to-left (reset ${resetPosition}, now ${leftEdge.position}/${leftEdge.max})`);
    }
    await page.screenshot({path:`artifacts/responsive/${viewport.name}-featured-discoveries.png`,fullPage:true});
  }
  // Expanding a guided mini-adventure must not let long copy escape its text bubble.
  const projectExpand = page.locator(".nc-phase-three-expand").first();
  if (await projectExpand.count()) {
    await projectExpand.scrollIntoViewIfNeeded();
    await projectExpand.click();
    const textBounds = await page.locator(".nc-phase-three-detail").first().evaluate(el => {
      const bubble=el.getBoundingClientRect();
      const copy=el.querySelector(".nc-phase-three-step-copy")?.getBoundingClientRect();
      return {bubbleRight:bubble.right,copyRight:copy?.right??bubble.right,bubbleLeft:bubble.left,copyLeft:copy?.left??bubble.left,scrollWidth:el.scrollWidth,clientWidth:el.clientWidth};
    });
    if (textBounds.copyRight > textBounds.bubbleRight + 1 || textBounds.copyLeft < textBounds.bubbleLeft - 1 || textBounds.scrollWidth > textBounds.clientWidth + 1)
      failures.push(`${viewport.name}: expanded project text overflows its text bubble: ${JSON.stringify(textBounds)}`);
    await page.screenshot({path:`artifacts/responsive/${viewport.name}-guided-project-expanded.png`,fullPage:true});
  }
  await page.evaluate(() => window.scrollTo(0,0));


  const nav = page.locator(".lh-bottom-nav");
  let guideLauncher;
  if (viewport.mobile) {
    // On phones the Ask destination is the single entry point; no floating launcher sits over learning content.
    await nav.getByRole("button", { name: /Ask/ }).click();
    await page.getByRole("button", { name: /Start a conversation/ }).click();
  } else {
    guideLauncher = page.getByRole("button", { name: "Open your learning guide" });
    await guideLauncher.waitFor({ state: "visible" });
    await guideLauncher.click();
  }
  await page.locator(".nc-guide-panel").waitFor();
  const guideNavGeometry = await page.evaluate(() => {
    const guide = document.querySelector(".nc-guide-dock")?.getBoundingClientRect();
    const nav = document.querySelector(".lh-bottom-nav")?.getBoundingClientRect();
    const guideZ = Number.parseInt(getComputedStyle(document.querySelector(".nc-guide-dock")).zIndex || "0", 10);
    const navZ = Number.parseInt(getComputedStyle(document.querySelector(".lh-bottom-nav")).zIndex || "0", 10);
    return { guideBottom: guide?.bottom ?? 0, guideLeft: guide?.left ?? 0, guideRight: guide?.right ?? 0, guideTop: guide?.top ?? 0, navTop: nav?.top ?? 0, navLeft: nav?.left ?? 0, navRight: nav?.right ?? 0, guideZ, navZ };
  });
  console.log(JSON.stringify({viewport:viewport.name,guideNavGeometry}));
  if (guideNavGeometry.guideBottom > guideNavGeometry.navTop + 1 || guideNavGeometry.navZ <= guideNavGeometry.guideZ) failures.push(`${viewport.name}: open Guide overlaps or sits above the bottom navigation`);
  await page.locator("#nc-guide-question").fill("Why do plants need sunlight?");
  await page.getByRole("button", { name: "Send" }).click();
  await page.getByText("Here is a helpful, age-aware answer for your question.").waitFor();
  await page.screenshot({ path: `artifacts/responsive/${viewport.name}-explorer-guide.png`, fullPage: true });
  if (tutorRequests.at(-1)?.ageBand !== "5–7") failures.push(`${viewport.name}: Guide did not send the Little Explorer age band`);
  await page.getByRole("button", { name: "Close learning guide" }).last().click();
  if (guideLauncher) await guideLauncher.waitFor({ state: "visible" });


  await nav.getByRole("button", { name: /Library/ }).click();
  await page.getByRole("heading", { name: "What shall we explore?" }).waitFor();
  await page.waitForFunction(() => {
    const main = document.querySelector(".lh-main");
    const nav = document.querySelector(".lh-bottom-nav");
    return !!main && Number.parseFloat(getComputedStyle(main).opacity) >= .99 &&
      getComputedStyle(nav).getPropertyValue("--nav-index").trim() === "1";
  }, null, { timeout: 5000 }).catch(() => failures.push(`${viewport.name}: Library content or active navigation did not settle after the page transition`));
  const libraryLayout = await page.locator(".lh-lesson-grid").evaluate(grid => {
    const card = grid.querySelector(".lh-lesson-card");
    const open = card?.querySelector(".nc-card-open");
    const image = open?.querySelector("img");
    return {
      columns: getComputedStyle(grid).gridTemplateColumns.split(" ").length,
      cardWidth: card?.getBoundingClientRect().width || 0,
      imageWidth: image?.getBoundingClientRect().width || 0,
      buttonDisplay: open ? getComputedStyle(open).display : "missing"
    };
  });
  const expectedColumns = viewport.mobile ? 1 : 3;
  if (libraryLayout.columns !== expectedColumns || libraryLayout.buttonDisplay !== "flex" ||
      Math.abs(libraryLayout.cardWidth - libraryLayout.imageWidth) > 2) {
    failures.push(`${viewport.name}: lesson cards are not arranged as a readable ${expectedColumns}-column library: ${JSON.stringify(libraryLayout)}`);
  }
  if (viewport.name === "desktop") {
    const waterSubject = await page.locator(".lh-lesson-card").filter({ hasText: "The great water journey" }).locator(".nc-card-open > span").innerText();
    if (!waterSubject.includes("Science")) failures.push("Earth science lessons must not be classified as Creative arts.");
  }
  await settleFullPage(page);
  await page.screenshot({ path: `artifacts/responsive/${viewport.name}-library.png`, fullPage: true });

  // Verify the real lazy-loaded 3D lesson scene and its learner-facing view controls.
  await page.locator(".lh-lesson-card").filter({ hasText: "The great water journey" }).locator(".nc-card-open").click();
  await page.locator(".lh-topic-model").waitFor({ state: "visible", timeout: 15000 });
  await page.getByRole("button", { name: "Reset 3D model view" }).click();
  await page.screenshot({ path: `artifacts/responsive/${viewport.name}-3d-water-cycle.png`, fullPage: true });
  const autoRotate = page.getByRole("button", { name: "Start automatic model rotation" });
  if (await autoRotate.isEnabled()) {
    await autoRotate.click();
    await page.getByRole("button", { name: "Stop automatic model rotation" }).click();
  }
  await page.locator(".nc-lesson .nc-back").click();
  await page.getByRole("heading", { name: "What shall we explore?" }).waitFor();

  await nav.getByRole("button", { name: /Play/ }).click();
  await page.getByRole("heading", { name: "Play, notice and learn." }).waitFor();
  await page.getByRole("button", { name: /The Chess Kingdom/ }).click();
  await waitForGameWorld(page, "Chess Kingdom");
  await page.screenshot({ path: `artifacts/responsive/${viewport.name}-chess-world.png`, fullPage: true });
  const accessibleChess = page.locator(".world-accessible").filter({ hasText: "Accessible chess board" });
  await accessibleChess.locator("summary").click();
  // Verify SAN history in deterministic two-player mode before testing the asynchronous opponent.
  await page.getByRole("button", { name: "Two players" }).click();
  await accessibleChess.getByRole("button", { name: "e2 p" }).click();
  await accessibleChess.getByRole("button", { name: "e4 empty" }).click();
  await page.locator(".world-turn").filter({ hasText: "Black to move" }).waitFor({ timeout: 5000 });
  if (!(await page.locator(".world-chess-history").innerText()).includes("e4")) failures.push(`${"${viewport.name}"}: chess move history did not record the opening move`);

  // Separately verify the guide responds to a legal opening move in solo mode.
  await page.getByRole("button", { name: "New game" }).click();
  await page.getByRole("button", { name: "Play the Guide" }).click();
  await accessibleChess.getByRole("button", { name: "e2 p" }).click();
  await accessibleChess.getByRole("button", { name: "e4 empty" }).click();
  await page.getByText(/The Guide (played|moved)|Checkmate/).waitFor({ timeout: 20000 });
  await page.locator(".world-turn").filter({ hasText: "White to move" }).waitFor({ timeout: 20000 });
  await page.locator(".world-toolbar").getByRole("button", { name: "Sound on" }).click();
  await feedbackControls.getByRole("button", { name: "Appearance settings" }).click();
  const gamePrefsPanel = page.locator("#lh-appearance-popover");
  await gamePrefsPanel.getByRole("button", { name: "Sound Off" }).waitFor();
  await gamePrefsPanel.getByRole("button", { name: "Sound Off" }).click();
  await gamePrefsPanel.locator(".lh-appearance-close").click();
  await page.locator(".world-toolbar").getByRole("button", { name: "Sound on" }).waitFor();
  const worldToolbar = page.locator(".world-toolbar");
  await worldToolbar.waitFor({ state: "visible" });
  await worldToolbar.locator(".world-back").click();
  await page.getByRole("heading", { name: "Play, notice and learn." }).waitFor();

  // Word Workshop tracks only the current turn's letters; hold-to-undo must restore the rack and disable checking.
  await page.getByRole("button", { name: /The Word Workshop/ }).click();
  await waitForGameWorld(page, "Word Workshop");
  await page.screenshot({ path: `artifacts/responsive/${viewport.name}-word-workshop.png`, fullPage: true });
  const youngDictionaryText = await page.locator(".world-help").filter({ hasText: "Learning dictionary contains" }).innerText();
  const youngDictionaryCount = Number(youngDictionaryText.match(/contains (\d+) words/)?.[1] || 0);
  if (youngDictionaryCount < 80) failures.push(`${viewport.name}: Explorer vocabulary dictionary is unexpectedly small (${youngDictionaryCount})`);
  const accessibleWords = page.locator(".world-accessible").filter({ hasText: "Accessible board and letter tiles" });
  await accessibleWords.locator("summary").click();
  await accessibleWords.locator(".world-rack button:not([disabled])").first().click();
  await accessibleWords.getByRole("button", { name: "Row 8, column 8, empty" }).click();
  const checkAllWords = page.getByRole("button", { name: "Check all words" });
  if (!(await checkAllWords.isEnabled())) failures.push(`${viewport.name}: Word Workshop did not enable checking after a new tile was placed`);
  const undoWordTile = page.getByRole("button", { name: "Hold to remove last letter" });
  await undoWordTile.dispatchEvent("pointerdown");
  await page.waitForTimeout(700);
  await undoWordTile.dispatchEvent("pointerup");
  if (await checkAllWords.isEnabled()) failures.push(`${viewport.name}: undo did not clear current-turn word validation state`);
  await page.locator(".world-toolbar .world-back").click();
  await page.getByRole("heading", { name: "Play, notice and learn." }).waitFor();

  // Property City must expose a visible, age-appropriate financial learning mission.
  await page.getByRole("button", { name: /The Property City/ }).click();
  await waitForGameWorld(page, "Property City");
  await page.screenshot({ path: `artifacts/responsive/${viewport.name}-property-city.png`, fullPage: true });
  const cityGoals = page.locator(".world-city-goals");
  await cityGoals.waitFor({ state: "visible" });
  const youngForecast = page.locator(".world-city-forecast");
  await youngForecast.waitFor({ state: "visible" });
  if (await youngForecast.locator(":scope > div").count() !== 3) failures.push(`${viewport.name}: Property City next-turn forecast should show savings, loan cost and rent potential`);
  if (!(await cityGoals.getByText("Build savings of ₦300").count())) failures.push(`${viewport.name}: Explorer Property City savings mission was not shown`);
  if (await cityGoals.locator('[role="progressbar"]').count() !== 2) failures.push(`${viewport.name}: Property City did not show both players' mission progress`);
  await page.locator(".world-toolbar .world-back").click();
  await page.getByRole("heading", { name: "Play, notice and learn." }).waitFor();
  await nav.getByRole("button", { name: /Ask/ }).click();
  await page.getByRole("heading", { name: "What would you like to find out?" }).waitFor();

  await page.locator(".lh-age-pill").click();
  await page.locator(".lh-age-card").nth(1).click();
  await page.waitForSelector('.lh-app-shell[data-age-band="innovators"]');
  await page.getByRole("heading", { name: /curiosity has no edges/i }).waitFor();
  await settleFullPage(page);
  await page.screenshot({ path: `artifacts/responsive/${viewport.name}-innovator-home.png`, fullPage: true });

  if (viewport.mobile) {
    await nav.getByRole("button", { name: /Ask/ }).click();
    await page.getByRole("button", { name: /Start a conversation/ }).click();
  } else {
    await guideLauncher.click();
  }
  await page.locator("#nc-guide-question").fill("How could I design a solar-powered model?");
  await page.getByRole("button", { name: "Send" }).click();
  await page.getByText("Here is a helpful, age-aware answer for your question.").waitFor();
  await page.screenshot({ path: `artifacts/responsive/${viewport.name}-innovator-guide.png`, fullPage: true });
  if (tutorRequests.at(-1)?.ageBand !== "9–12") failures.push(`${viewport.name}: Guide did not send the Young Innovator age band`);
  await page.getByRole("button", { name: "Close learning guide" }).click();
  await nav.getByRole("button", { name: /Library/ }).click();
  await page.getByRole("heading", { name: "Choose a question worth investigating." }).waitFor();
  await nav.getByRole("button", { name: /Play/ }).click();
  await page.getByRole("heading", { name: "Think ahead. Make a move. Learn from it." }).waitFor();
  await page.getByRole("button", { name: /The Property City/ }).click();
  const olderCityGoals = page.locator(".world-city-goals");
  const olderPlayerGoals = olderCityGoals.locator(".world-city-goal");
  await olderPlayerGoals.first().waitFor({ state: "visible" });
  const olderMissionCount = await olderPlayerGoals.locator("b").filter({ hasText: "Grow net worth to ₦2,000" }).count();
  if (olderMissionCount !== 2) failures.push(`${viewport.name}: both players should have the Innovator net-worth mission (found ${olderMissionCount})`);
  if (await page.locator(".world-city-forecast > div").count() !== 3) failures.push(`${viewport.name}: Innovator Property City forecast is incomplete`);
  await page.locator(".world-toolbar .world-back").click();
  await page.getByRole("heading", { name: "Think ahead. Make a move. Learn from it." }).waitFor();
  await nav.getByRole("button", { name: /Ask/ }).click();
  await page.getByRole("heading", { name: "What are you curious enough to investigate?" }).waitFor();

  await nav.getByRole("button", { name: /Parent/ }).click();
  await page.getByRole("heading", { name: "Learning, made visible." }).waitFor();
  await settleFullPage(page);
  await page.screenshot({ path: `artifacts/responsive/${viewport.name}-parent-overview.png`, fullPage: true });
  await page.waitForTimeout(800);
  if (!progressStore.has("explorers") || !progressStore.has("innovators")) failures.push(`${viewport.name}: progress was not persisted for both learning profiles`);

  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    document: document.documentElement.scrollWidth,
    body: document.body.scrollWidth,
    ageBand: document.querySelector(".lh-app-shell")?.getAttribute("data-age-band"),
    page: document.querySelector(".lh-app-shell")?.getAttribute("data-page"),
    nav: !!document.querySelector(".lh-bottom-nav"),
  }));
  if (dimensions.document > dimensions.viewport + 1 || dimensions.body > dimensions.viewport + 1) failures.push(`${viewport.name}: horizontal overflow ${dimensions.document}/${dimensions.viewport}`);
  if (dimensions.ageBand !== "innovators" || dimensions.page !== "parent" || !dimensions.nav) failures.push(`${viewport.name}: new app shell navigation state was not preserved: ${JSON.stringify(dimensions)}`);
  if (errors.length) failures.push(`${viewport.name}: browser errors: ${errors.join("; ")}`);
  console.log(JSON.stringify({ viewport: viewport.name, journeys: "passed", ...dimensions, progressBands: [...progressStore.keys()], errors }));
  await page.close();
}
await browser.close();
if (failures.length) { console.error(failures.join("\n")); process.exit(1); }
