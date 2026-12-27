# 3D lesson model coverage audit

Audit source: `src/TopicScene3D.tsx`, lesson sources `src/content.ts`, `src/curriculum.ts`, `src/phase-five-content.ts`, and `src/phase-six-content.ts`.

## Findings

- 44 distinct lesson IDs were found in the four current lesson source files.
- 25 named React Three Fiber model components are defined in `TopicScene3D.tsx`.
- Every one of the 44 lesson IDs has an explicit model route.
- This is **not** 44 unique bespoke models: several related lessons intentionally share a conceptual model.
- The scene components primarily use procedural geometry and illustrative materials. They are interactive teaching diagrams, not photorealistic scientific replicas.
- The existing `modelAccuracyNote()` caveats must remain visible. They explain where scale, dimensions, physical behaviour or data are simplified.
- Do not describe a scene as scientifically validated solely because it is routed to a model component.

## Per-lesson routing

| Lesson ID | Model component | Reuse |
|---|---|---|
| `animals` | FoodWebModel | Shared by 5 lessons |
| `art` | ArtModel | Dedicated mapping |
| `circuit` | CircuitModel | Shared by 2 lessons |
| `citizenship` | HistoryModel | Shared by 3 lessons |
| `city-planners` | CityModel | Dedicated mapping |
| `climate-resilience` | ClimateModel | Dedicated mapping |
| `coding` | CodingModel | Shared by 3 lessons |
| `creative-economics` | MoneyModel | Shared by 4 lessons |
| `data-detectives` | DataModel | Dedicated mapping |
| `digital-citizenship` | PrivacyModel | Dedicated mapping |
| `earth` | GeographyModel | Shared by 3 lessons |
| `ecosystems-nigeria` | FoodWebModel | Shared by 5 lessons |
| `electricity` | CircuitModel | Shared by 2 lessons |
| `engineering` | CodingModel | Shared by 3 lessons |
| `engineering-design` | CodingModel | Shared by 3 lessons |
| `evidence-lab` | EvidenceModel | Dedicated mapping |
| `farming` | FoodWebModel | Shared by 5 lessons |
| `foodweb` | FoodWebModel | Shared by 5 lessons |
| `forces` | ForcesModel | Shared by 2 lessons |
| `fractions` | FractionModel | Dedicated mapping |
| `french` | ReadingModel | Shared by 5 lessons |
| `geography` | GeographyModel | Shared by 3 lessons |
| `health` | HeartModel | Shared by 2 lessons |
| `health-body` | HeartModel | Shared by 2 lessons |
| `history` | HistoryModel | Shared by 3 lessons |
| `languages` | ReadingModel | Shared by 5 lessons |
| `machines` | ForcesModel | Shared by 2 lessons |
| `materials` | MaterialsModel | Dedicated mapping |
| `measurement` | MeasurementModel | Dedicated mapping |
| `money` | MoneyModel | Shared by 4 lessons |
| `money-decisions` | MoneyModel | Shared by 4 lessons |
| `money-maths` | MoneyModel | Shared by 4 lessons |
| `movement` | WaveModel | Shared by 3 lessons |
| `multiplication` | MultiplicationModel | Dedicated mapping |
| `music` | WaveModel | Shared by 3 lessons |
| `nigeria` | GeographyModel | Shared by 3 lessons |
| `nigerian-ecosystems` | FoodWebModel | Shared by 5 lessons |
| `nigerian-history` | HistoryModel | Shared by 3 lessons |
| `plants` | PlantModel | Dedicated mapping |
| `reading` | ReadingModel | Shared by 5 lessons |
| `shapes` | GeometryModel | Dedicated mapping |
| `sound-music` | WaveModel | Shared by 3 lessons |
| `space` | SolarModel | Dedicated mapping |
| `stories` | ReadingModel | Shared by 5 lessons |
| `systems-thinking` | SystemsModel | Dedicated mapping |
| `water` | WaterModel | Shared by 2 lessons |
| `weather` | WaterModel | Shared by 2 lessons |
| `word-builders` | ReadingModel | Shared by 5 lessons |

## Current quality controls

- Deferred loading: `TopicVisualStory` lazy-loads `TopicScene3D`.
- Device budget: lower DPR, reduced antialiasing and disabled shadows on lower-power/mobile devices.
- Motion accessibility: `prefers-reduced-motion` disables continuous scene animation.
- Navigation: orbit controls support drag rotation and bounded zoom.
- Experiments: water, plant, circuit and friction scenes expose learner-operated controls.
- This branch adds explicit **Reset view** and optional **Auto-rotate** controls. Auto-rotate is unavailable when reduced motion is requested.
- Accuracy caveats distinguish schematic models from scale drawings, measured data or numerical simulations.

## Remaining scientific and visual work

A subject-matter review is still required for each factual model before describing it as validated. The next asset-quality phase should prioritise high-value topics (human anatomy, solar system, ecosystems, geography, circuits and forces), use authoritative open educational/scientific assets with clear licences, and retain a lower-cost procedural fallback for constrained phones. Avoid adding high-resolution textures or post-processing until real-device frame-time and memory measurements justify them.
