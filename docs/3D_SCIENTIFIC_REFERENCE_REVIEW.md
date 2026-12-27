# Scientific reference review — priority 3D scenes

This is a source-alignment review, not a claim of external scientific certification.

## Solar system scene

Authoritative references:
- NASA, Solar System Facts: https://science.nasa.gov/solar-system/solar-system-facts/
- NASA, Planetary Fact Sheet: https://nssdc.gsfc.nasa.gov/planetary/factsheet/
- NASA, Chapter 1: The Solar System: https://science.nasa.gov/learn/basics-of-space-flight/chapter1-2/

Checks applied:
- The scene now represents all eight recognised planets rather than four.
- Saturn has a ring feature.
- The order is Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus and Neptune.
- The orbit animation speeds decrease outwards, preserving the correct qualitative ordering of orbital periods.
- The on-screen accuracy note explicitly says that planet sizes, spacing and animation speeds are compressed and not to scale or exact period ratios.
- The animation is an explanatory visual, not an n-body gravitational simulation. The model must not imply that its orbital paths are calculated from live physical parameters.

## Water-cycle scene

Authoritative references:
- NASA Earth Observatory, The Water Cycle: https://science.nasa.gov/earth/earth-observatory/the-water-cycle/
- NOAA Education, The Water Cycle: https://www.noaa.gov/education/resource-collections/freshwater/water-cycle
- NASA GPM, The Water Cycle: https://gpm.nasa.gov/education/water-cycle

Checks:
- Evaporation is liquid water changing to water vapour; condensation forms cloud droplets; precipitation returns water to the surface.
- NASA and NOAA describe a more complex cycle including transpiration, sublimation, infiltration, groundwater, runoff and storage. The current scene is intentionally a simplified subset and must keep its caveat.
- Do not teach the cycle as a rigid one-way sequence or imply that every water molecule follows the same path.

## Plant-growth scene

Reference already cited in lesson content: Royal Horticultural Society and Britannica.
Review requirement:
- Germination needs water, oxygen and a suitable temperature; light requirements vary by species and developmental stage.
- Photosynthesis uses light energy, water and carbon dioxide to produce sugars and releases oxygen.
- Most of a plant's dry biomass comes from carbon fixed from atmospheric carbon dioxide, not soil. Soil supplies water and mineral nutrients.
- The current plant model is a conceptual growth illustration, not a quantitative photosynthesis or biomass simulation.

## Scope not yet reviewed to certification

Human anatomy, Nigerian ecosystems, geography, electricity/circuits, friction/forces, climate resilience and the remaining topic models still need individual reference checks. Keep their visible caveats; do not label them scientifically validated. Future geometry/textures must use authoritative open assets with licence attribution, and every asset must be checked for correct scale, orientation and age-appropriate explanation.


## Targeted model review — anatomy, ecosystems, Nigerian geography, circuits and forces

Review date: 2026-12-27. This is a content-and-geometry audit against cited references, not a claim of medical, scientific or curriculum-board certification. The existing procedural models are explanatory illustrations; none is a measured physical simulation.

### Human anatomy — heart and circulation

References:
- US National Heart, Lung, and Blood Institute (NHLBI), [How the Heart Works: Anatomy](https://www.nhlbi.nih.gov/health/heart/anatomy)
- OpenStax, [Anatomy and Physiology 2e: Heart Anatomy](https://openstax.org/books/anatomy-and-physiology/pages/19-1-heart-anatomy)
- OpenStax, [Concepts of Biology: Circulatory and Respiratory Systems](https://openstax.org/books/concepts-biology/pages/16-3-circulatory-and-respiratory-systems)

Findings:
- The heart icon has now been replaced with a labelled four-chamber schematic: right/left atria above right/left ventricles, a central septum cue and colour-coded sides. The diagram is intentionally schematic and does not depict detailed valves, vessel connections or pulmonary/systemic circulation.
- The current label “HEART · BLOOD · BODY” is too broad for what is actually drawn and could imply that the icon teaches circulation.
- Correct teaching facts: the human heart has two atria and two ventricles; the right side sends oxygen-poor blood to the lungs; the left side sends oxygen-rich blood to the body; valves support one-way flow.
- **Disposition: limited chamber-recognition aid only.** The new schematic may support identifying the four chambers, but it is not an anatomically complete cross-section and must not be used to assess blood-flow order or clinical anatomy.

### Ecosystems — food-web model

References:
- OpenStax, [Energy Flow through Ecosystems](https://openstax.org/books/concepts-biology/pages/20-1-energy-flow-through-ecosystems)
- OpenStax Biology 2e, [Energy Flow through Ecosystems](https://openstax.org/books/biology-2e/pages/46-2-energy-flow-through-ecosystems)

Findings:
- The current model includes grass, grasshopper, frog, snake, hawk and fungi, which is a useful illustrative chain plus decomposer.
- The current links are mostly a single chain, not a genuinely interconnected web. A food web needs multiple feeding links and should not be presented as a complete ecosystem.
- The grass-to-fungi link is not sufficiently explained: decomposers obtain matter and energy from dead organisms and waste, not by eating living grass in the same way a herbivore does.
- The current arrows are described as energy flow. Arrows should point from the food/resource to the consumer; decomposer links should originate from dead organic matter/waste and be clearly distinguished.
- **Disposition: suitable only as a simplified feeding-pathway illustration, not a complete food web.** Expand to multiple prey choices and add dead organic matter/waste as the decomposer input before calling it a food web.

### Geography — Nigerian landscapes

References:
- Federal Republic of Nigeria, [Our Geography — Nigeria High Commission, Canberra](https://canberra.foreignaffairs.gov.ng/about-nigeria.html)
- FAO, [Nigeria Country Report: Plant Genetic Resources](https://www.fao.org/4/i1500e/Nigeria.pdf)
- UNICEF Nigeria, [Climate Landscape Analysis for Children in Nigeria](https://www.unicef.org/nigeria/media/8311/file/Climate%20Landscape%20Analysis%20for%20Children%20in%20Nigeria%202023.pdf)

Findings:
- The current `GeographyModel` is a generic partial sphere, flat plane and three markers. It has no recognisable Nigerian outline, coastline, Niger/Benue river system, north arrow, scale, coordinates or ecological-zone boundaries.
- Nigeria's landscapes vary from southern mangrove/freshwater swamp and rainforest through derived/Guinea savanna to Sudan/Sahel savanna, with distinct highland areas. Avoid describing this as a simple uniform north/south split.
- **Disposition: not approved as a map of Nigeria or a spatial geography model.** It may be labelled a generic landscape globe only. A Nigerian geography scene needs a sourced map outline, named rivers/regions, a legend and a clear note that ecological boundaries are approximate.

### Electricity and circuits

References:
- OpenStax, [Physics: Series Circuits](https://openstax.org/books/physics/pages/19-2-series-circuits)
- OpenStax, [Physics: Ohm's Law](https://openstax.org/books/physics/pages/19-1-ohms-law)

Findings:
- The current `CircuitModel` shows a battery-like block, bulb and two arc-shaped conductors. The switch state is represented by a colour/label change; a visible mechanical switch and an actual opened conductor gap are not represented.
- The closed-path concept is correct at a very high level: a complete conducting path connected to a voltage source permits current; opening the path interrupts it. The model does not calculate voltage, resistance, current or power.
- The current “CLOSED LOOP · CURRENT CAN FLOW” wording is acceptable only as a conceptual state label, not as a quantitative simulation. Never imply that electrons travel from the positive terminal to the negative terminal; conventional current direction and electron drift are different conventions.
- **Disposition: conceptual circuit illustration only.** Improve by drawing a clear battery-symbol, wires, bulb and visible switch gap/closed contact; keep mains-electricity safety warning and use low-voltage kits only.

### Forces and friction

References:
- OpenStax, [Physics: Newton's Laws — Section Summary](https://openstax.org/books/physics/pages/4-section-summary)
- OpenStax, [Physics: Newton's Laws — Introduction](https://openstax.org/books/physics/pages/4-introduction)

Findings:
- The current `ForcesModel` moves a ball along a sloped platform and changes its animation speed based on a high-friction flag. It does not calculate forces, mass, acceleration, normal reaction, gravity, or a force balance.
- The scene risks implying that friction is a fixed speed setting. In reality friction depends on interacting surfaces and normal force; it opposes relative sliding (or the tendency to slide), while its direction and magnitude depend on the contact situation.
- Newton's second law relates net force to acceleration (`F_net = m × a`). Balanced forces do not change velocity; an unbalanced net force causes acceleration.
- **Disposition: qualitative animation only, not a physics simulation.** Label it “illustrative motion — not to scale; no forces are calculated.” A validated teaching scene should show force arrows (weight, normal and friction), disclose the simplified assumptions, and distinguish speed from acceleration.

## Release-gate consequence

These five reviews are now documented with authoritative source alignment and explicit limitations. They are **not all scientifically validated models**: anatomy and Nigerian geography require replacement geometry; ecosystems needs a true branching web and a correctly represented decomposer pathway; circuits needs a visible switch/path; forces must remain explicitly qualitative until force vectors and assumptions are represented. The UI and lesson copy must not describe any of these scenes as accurate simulation or certified anatomy/map content.


### Follow-up implementation note — 2026-12-27
- Anatomy geometry has been upgraded from a decorative heart silhouette to a labelled four-chamber schematic with right/left colour coding and a central septum cue. The labels are chamber names, not a claim of anatomical scale or full circulation modelling.
- The remaining priority model geometry work is still open: true branched food web with detritus pathway; sourced Nigerian map geometry; visible circuit switch contacts and open gap; and force-vector teaching with stated assumptions. The model notes continue to disclose these limitations.


## Implementation follow-up — branching ecosystem and Nigerian country outline

- The ecosystem scene now presents multiple feeding routes: grass feeds grasshoppers, rabbits and mice; grasshoppers can feed frogs and small birds; frogs and mice can feed snakes; rabbits, birds and snakes can feed a hawk. These are illustrative example links, not a complete inventory of Nigerian species or a claim that every predator consumes every listed prey.
- Dead organisms and waste are represented as detritus. Arrows from organisms to detritus, then from detritus to fungi, distinguish decomposition from herbivory. The visual still does not model population dynamics, trophic efficiencies or nutrient-cycle rates.
- The Nigeria scene now uses a generalized country outline extracted from Natural Earth 1:10m Admin-0 country data, selecting Nigeria (ADM0_A3=NGA). The source geometry uses WGS84 geographic coordinates; a simplified outline is stored in `src/data/nigeria-boundary.json`.
- Natural Earth country-level data is public domain. Its generalized boundary is appropriate for a learning illustration, not legal, cadastral or navigation use. City markers are approximate and do not constitute a geocoded gazetteer.
- Rivers, state boundaries and ecological-zone polygons have deliberately not been invented. They remain future data-backed additions; the current scene is a country outline with a few approximate orientation markers.
- Reference: Natural Earth, Admin 0 — Countries, 1:10m: https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-0-countries/
- Data provenance: `nvkelso/natural-earth-vector/geojson/ne_10m_admin_0_countries.geojson`, feature selected by `ADM0_A3=NGA`; the source feature was simplified for this scene while preserving its geographic extent.
