# The Ukaegbu’s Club House — User Guide

This guide explains how a parent or learner can move through the Club House, use the 3D lesson viewer and learning guide, play the learning worlds, and understand the available controls. The interface is responsive: the same destinations are available on phones, tablets and desktops, although navigation controls may be arranged differently.

> **Release status:** this guide describes the current feature branch, not a live production release. Some AI and voice functions depend on the configured Gemini service, browser permissions and network availability. The automated screenshot set uses a deterministic mock tutor response so that interface screenshots and interaction tests do not depend on a live model response.

## Screenshot companion

The responsive browser test captures screenshots for the main parts explained below at phone and desktop sizes. Open [GitHub Actions](https://github.com/edwindavid-ui/The-Ukaegbu-s-Club-House/actions), choose the latest passing **Frontend responsive and performance verification** run for this branch, then download its **`clubhouse-responsive-qa`** artifact and unzip it; screenshots are named by viewport and screen, for example:

| Guide section | Screenshot filename |
| --- | --- |
| Parent login | `login-desktop.png` |
| Parent account panel | `parent-account-panel-desktop.png` |
| Age-group landing | `*-age-landing.png` |
| Appearance and typography controls | `*-appearance-settings.png` |
| Dark-theme landing/home | `*-age-landing-dark.png`, `*-explorer-home-dark.png` |
| Explorer home | `*-explorer-home.png` |
| Explorer learning guide | `*-explorer-guide.png` |
| Lesson library | `*-library.png` |
| 3D water-cycle lesson | `*-3d-water-cycle.png` |
| Chess world | `*-chess-world.png` |
| Word Workshop | `*-word-workshop.png` |
| Property City | `*-property-city.png` |
| Innovator home | `*-innovator-home.png` |
| Innovator learning guide | `*-innovator-guide.png` |
| Parent overview | `*-parent-overview.png` |

The `lenis-mobile` screenshots use a 414px touch viewport; `lenis-desktop` uses a 1440px viewport. These are automated browser captures, not photographs of a physical iPhone, Android device or iPad. Screenshots show the interface at the tested commit and can change as the branch evolves. The login, age landing and home scenes now use a lazy-loaded Three.js open-book sculpture with a studio HDR environment; the scene responds subtly to pointer and scroll position. On low-power screens the canvas uses a reduced pixel ratio and antialiasing setting. For later builds, use the newest passing responsive run artifact; the guide and its screenshot map should be updated in the same feature change whenever a user-facing flow, control or screen changes.

## 1. Start at the home screen

1. Open the Club House website.
2. Read the short introduction and choose the age group that matches the learner.
3. Choose **Little Explorers (ages 5–7)** for the younger learning journey, or **Young Innovators (ages 9–12)** for the older journey.
4. A parent can use the account control to open account actions. The learning experience does not ask children to enter personal details.

The age choice changes the learning content, instructions and game missions. It is not a restriction on a child's curiosity or ability. The landing page uses a deliberately asymmetric layout, generous spacing and a monochrome visual system. Its 3D book scene is decorative and does not contain a lesson or collect personal information.

## 2. Move around the learning space

Use the main navigation to move between:

- **Home** — the selected age group's discovery landing page.
- **Library** — browse the available lessons and open a topic.
- **Play** — enter the learning game worlds.
- **Ask** — open the learning guide.
- **Parent** — view the parent-facing overview and available progress information.

On smaller touch screens, the navigation is arranged for touch and the guide is opened from the Ask destination rather than floating over lesson content. On wider screens, the guide can also be opened from its learning-guide launcher.

Use the page's own Back control to leave a lesson or game world and return to its parent screen. Use the main navigation when you want to change destination.

## 3. Browse the Library and open a lesson

1. Choose **Library**.
2. Browse the lesson cards. Each card introduces a topic before opening the lesson.
3. Select a lesson card to open its learning content.
4. Read the introduction and follow the lesson's activities, diagrams or model.
5. Use the lesson's Back control to return to the library.

Lesson cards can have different subject accents and imagery. The imagery is a preview of the topic; it is not a substitute for reading the lesson explanation.

## 4. Use the 3D learning viewer

When a lesson includes a 3D model:

- **Drag or touch-drag** on the model to change the viewing angle.
- **Pinch** on a supported touch screen, or use the available pointer controls, to adjust the view.
- Choose **Reset 3D model view** to return the camera to its starting position.
- Choose **Start automatic model rotation** to let the model turn while you observe it. Choose **Stop automatic model rotation** to stop it.
- Read the lesson text and model labels together. The model is an aid to understanding, not proof that every real-world measurement or process is represented to scale.

Some models are conceptual illustrations made from reusable 3D components. For example, the solar-system scene identifies all eight planets but deliberately compresses their sizes, distances and orbital speeds. It is not a scale model or a physics simulation. A simplified water-cycle scene should likewise be read with its accompanying explanation; the real water cycle has multiple connected pathways, not one compulsory sequence.

If a model appears blank, wait briefly for it to load, check the network connection, and return to the lesson once. If it still does not appear, use the lesson text and report the topic and device to the project maintainer.

## 5. Ask the learning guide

The guide is a context-aware learning companion. It can answer typed questions and, where the service and browser support it, help with voice.

### Text questions

1. Open **Ask** (or the learning-guide launcher on a wide screen).
2. Type one clear question in the message field.
3. Press **Send**.
4. Read the answer. The small response-time note, when present, reports how long the request took.
5. Ask a follow-up if you need a simpler explanation, another example or a next step.

The guide receives the selected age band and relevant current-page or lesson context. Ask one question at a time when possible. If the question is unclear, the guide may ask for clarification instead of guessing. The home, login and age-landing screens use a consistent type scale, grayscale palette, generous negative space and restrained press/hover feedback. Scroll and pointer movement shift the hero scene slightly; these effects respect reduced-motion settings.

### Voice questions and read-aloud

1. Open the guide and choose its microphone/voice action.
2. Allow microphone access only if a parent or guardian approves.
3. Speak a short question, then stop the recording if it does not stop automatically.
4. Read the transcript and answer. If generated audio is available, use the playback control to hear it.

The browser may use a device voice as a fallback when generated speech is unavailable. Voice recording requires a supported browser, microphone permission and a working connection. If permission is denied or voice is unsupported, type the question instead.

### Close or minimize

Use **Minimize** to tuck the guide away while keeping it available to reopen. Use **Close** to end the current guide panel. On phones, open the guide from **Ask** so it does not cover the main lesson navigation.

## 6. Play the learning worlds

Open **Play** and choose a game. Game rules and available activities differ; follow the instructions shown inside each world.

### The Chess Kingdom

- Choose the two-player mode to take turns with another person, or **Play the Guide** for the available solo opponent.
- Select a piece, then select a highlighted legal destination.
- The board enforces legal moves and the move history records the game.
- Use **New game** to restart and the game's Back control to leave.

The chess rules are enforced by the chess engine. The guide/opponent service can only select from the legal moves supplied by the game; it is not a substitute for a human chess coach.

### The Word Workshop

- Open the accessible board and letter-tile controls if you prefer keyboard and screen-reader-friendly interaction.
- Select a letter from the rack, then choose an available board square.
- Use the word-check action when you are ready to validate the current play.
- The hold-to-remove action undoes the most recently placed letter from the current turn.

This is a learning word game, not a claim of full official Scrabble rules or tournament scoring.

### Property City

- Follow the mission displayed for the selected age band.
- Review the forecast before making a decision. It explains the savings, borrowing-cost and rent-potential information used by the simplified game.
- Check each player's mission progress as the game advances.
- Use the in-game Back control to return to Play.

Property City is a simplified financial-learning activity, not financial advice and not the complete official Monopoly ruleset. Use it to discuss saving, costs, choices and trade-offs.

## 7. Parent overview and progress

Open **Parent** from the main navigation to view the parent-facing overview. The current browser-based learning flow records progress locally for the selected age profiles. The automated journey verifies that progress records are written for both age bands during the test session.

Local browser storage is not the same as a synced family account or a guaranteed cross-device record. Do not assume that progress on one device automatically appears on another unless a later release explicitly provides that capability.

## 8. Sound, touch feedback and appearance

1. Open **Appearance settings** from the feedback/settings control.
2. Toggle **Sound** independently from **Touch feedback**.
3. Choose a **Colour theme** (Warm paper, Meadow, Lavender or Dark · high contrast).
4. Choose an **Icon style** (Classic, Soft rounded or Minimal).
5. Set **Text size** to Compact, Standard or Large.
6. Set **Font style** to Rounded, Editorial or System.
7. Close the settings panel when finished.

The appearance choices are stored in the browser for the current site. Text size and font style are applied through shared responsive typography settings; they are not a device-wide accessibility setting and do not automatically sync to another browser or device. Haptic vibration depends on device and browser support. When vibration is unavailable, the interface provides a visual feedback cue instead. Respect the learner's preference and keep sound off when it would disturb others.

## 9. Accessibility and device tips

- Use the visible labels and accessible controls rather than relying on icons alone.
- The games expose accessible board/letter controls for keyboard and assistive-technology use.
- Use the system's reduced-motion preference; automatic 3D rotation is disabled when reduced motion is requested.
- On phones, hold the device comfortably and use touch targets rather than trying to drag tiny visual details.
- On tablets and desktops, use a mouse, trackpad or touch input as supported.
- If text or a model feels crowded, rotate the device, zoom the page with the browser, or return to the previous screen. Report the exact screen and viewport so the issue can be reproduced.

## 10. Privacy and safe use

- A child does not need to type a name, home address, school, phone number, password or other identifying information to ask a learning question.
- A parent or guardian should supervise microphone permissions and voice use.
- Only send a question when the learner chooses to use the guide. Avoid entering personal or confidential information into chat.
- AI responses can be incomplete or incorrect. Check important facts with a trusted adult, teacher or reliable learning source.
- A successful website build does not guarantee that the external AI service is available or has remaining quota.

## 11. Troubleshooting

| What happens | What to try |
| --- | --- |
| A lesson card does not open | Wait a moment, tap once, then return to Library and try again. |
| A 3D model is slow or blank | Check the connection, wait for loading, then reopen the lesson. |
| The guide does not answer | Check the connection and try a shorter, clearer question. The AI service may be temporarily unavailable or rate-limited. |
| Microphone access fails | Ask a parent/guardian to check browser permission, or type the question. |
| No sound is heard | Check the device volume, the site's sound preference and whether the browser allows audio playback. |
| Touch feedback is absent | The device/browser may not support vibration; visual feedback may still appear. |
| The page is wider than the screen | Reload once and report the device, browser, page and screen orientation. |
| Progress is missing on another device | Current local browser progress may not sync across devices. |

When reporting a problem, include the page name, age band, device type, browser and what you tapped immediately before the problem. Do not include passwords, tokens or children's personal details.

---


## Colour themes and readability

Open **Appearance settings** from the header, then use **Colour theme**. The existing theme list now includes **Dark · high contrast**, alongside Warm paper, Meadow and Lavender. The selected theme is saved with the other appearance preferences and applies across the learning home, age-selection landing and parent sign-in surface.

Dark mode uses a near-black blue-grey background (#101216), near-white primary text (#F4F5F7), light-grey supporting text (#C3CBD5), raised panels (#1B2028), clearly bordered form fields and a near-white primary action with dark text. Links and keyboard focus use a light blue accent (#B8D5FF / #A8CAFF). This keeps primary and secondary text distinct from their backgrounds; avoid reducing opacity on body copy. The theme is designed for comfortable reading rather than using saturated neon accents.

The responsive QA artifact now includes `*-age-landing-dark.png` and `*-explorer-home-dark.png` at mobile and desktop viewports, in addition to the light-theme screenshots. The automated test switches themes, checks the document theme state and restores Warm paper before continuing the journey.

## Current feature boundaries

This guide intentionally distinguishes the available interface from capabilities that are not yet guaranteed:

- The lesson library has model routes for its audited lesson IDs, but that does not mean every lesson has a unique, independently science-certified model.
- The 3D scenes are educational visualizations, not engineering-grade simulations.
- The Word Workshop is a practice activity rather than full official Scrabble.
- Property City is a simplified financial-learning game rather than official Monopoly.
- Local progress is browser-local in the current documented flow.
- Voice availability depends on external service access, browser support and permission.
- Automated screenshots and browser tests do not replace physical-device testing.

For release readiness, the project team should validate the live AI service, scientific content, accessibility with real assistive technology, and performance on physical low-power phones and tablets. Every future user-facing build should update this guide, add or refresh the corresponding automated screenshots, and rerun both build and responsive checks before it is considered release-ready.
