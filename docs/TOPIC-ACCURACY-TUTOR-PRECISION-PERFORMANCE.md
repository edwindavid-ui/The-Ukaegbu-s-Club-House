# Topic model accuracy and tutor latency review

Updated: 2026-12-27

## Curriculum coverage

The current lesson sources contain 44 unique lesson IDs across `src/content.ts`, `src/curriculum.ts`, `src/phase-five-content.ts`, and `src/phase-six-content.ts`. The existing model router has explicit branches covering those IDs. This is a routing-coverage result, not proof that there are 44 unique 3D models: several lesson IDs intentionally share a component where the visual concept is similar.

The CI coverage check verifies lesson IDs are routed and that selected high-risk model families carry explanatory accuracy notes. It does not certify geometry, scale, material properties, scientific completeness or curriculum suitability.

## Accuracy improvements in this pass

- Added a visible accuracy note below each interactive scene, with topic-specific caveats for water cycle, plant growth, planetary motion, food webs, friction, circuits, measurement/data, climate resilience, digital safety, anatomy, geography, coding, history, language, music, art, materials and systems.
- Corrected the plant experiment explanation so water and light are not presented as the only growth requirements; oxygen, suitable temperature and mineral nutrients are also acknowledged.
- Clarified that the orbital paths and planet sizes are illustrative, not to scale.
- Clarified that food-web arrows represent energy transfer and that decomposers act on dead organisms and waste across the web.
- Clarified that the friction scene is qualitative rather than a numerical physics simulation.
- Clarified that the circuit scene does not calculate current, voltage, resistance or power.
- Clarified that climate, geography, anatomy and history scenes are conceptual visual aids, not authoritative maps, individual anatomy, or historical reconstructions.

## Rendering performance

- Static model families now use React Three Fiber's demand frameloop. OrbitControls still invalidates frames while the learner interacts.
- Continuously animated scenes retain the continuous frameloop.
- The existing mobile renderer continues to cap device pixel ratio and reduce antialiasing/shadow costs on smaller or lower-core devices.
- The 3D module remains dynamically imported by the lesson visual story, so the main application does not need to load it before a learner opens a lesson visual.

## Tutor precision and latency

- The tutor prompt now prioritises the exact requested task, answers multi-part questions in order, avoids unrelated generic lesson summaries, and uses page context only when it directly helps.
- It explicitly tells the model not to claim that a learner completed or selected an activity unless conversation context says so.
- It asks for concise answers to simple questions and expansion only when warranted.
- Tutor generation temperature is reduced from 0.4 to 0.25 for more consistent answers.
- Tutor requests allow one bounded retry against the same Gemini model for transient aborts, then use the configured fallback model. The retry is capped and is not an unbounded loop; it can add one retry interval, and provider/network latency remains external.
- Added tests for the direct-answer instructions, role-aware conversation history, and the bounded transient-retry policy.

## Remaining validation boundary

A software test cannot establish that every 3D model is scientifically accurate. A subject-matter review and topic-by-topic visual inspection are still required before describing the entire 44-lesson library as scientifically verified or claiming every lesson has bespoke geometry. Production latency also needs live request measurements across representative mobile networks.
