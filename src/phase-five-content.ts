import type { Lesson } from "./types";

/**
 * Phase five: curriculum-linked learning extensions.
 * Keep lesson data separate from the app shell so new learning can be added
 * without rewriting navigation, progress, parent sync or game components.
 */
export const phaseFiveLessons = [
  {
    id: "digital-citizenship",
    tag: "COMPUTING & DIGITAL LIFE",
    title: "Be a thoughtful digital citizen",
    img: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=900&q=80",
    intro: "Digital citizenship is about using technology safely, kindly and thoughtfully. The choices we make online can affect our privacy, relationships and learning.",
    steps: [
      ["Keep personal information private", "Personal information can identify or locate someone. Do not share a home address, school, phone number, passwords, live location or private family details. Ask a trusted adult before sharing information or creating an account."],
      ["Choose kind and respectful actions", "Messages can be misunderstood because readers cannot always hear a speaker's tone. Pause before posting, avoid hurtful comments and never forward a message or picture intended to embarrass someone."],
      ["Check information before believing it", "A photograph, headline or confident message is not proof that a claim is true. Compare information with reliable sources, check who published it and look for a date and supporting evidence."],
      ["Protect accounts and devices", "Use a long, unique passphrase with help from a trusted adult. Do not reuse passwords, open unexpected attachments or install unknown apps. Updates help fix security weaknesses."],
      ["Ask for help when something feels wrong", "Stop interacting with a suspicious message, do not reply to threats and do not arrange to meet an online contact. Save evidence only with adult help and tell a trusted adult promptly."]
    ],
    try: "With a trusted adult, examine three sample online messages. Identify which are trustworthy, which need checking and which should be ignored or reported. Never use a real password or personal account.",
    q: "You receive a message asking for your home address to claim a prize. What is the safest response?",
    opts: ["Send the address quickly", "Do not reply and tell a trusted adult", "Forward it to everyone"],
    a: 1,
    why: "Unexpected prize messages can be attempts to collect personal information. Do not reply or share details; ask a trusted adult to help check and report it.",
    src: "UK Safer Internet Centre; National Cyber Security Centre (NCSC) Cyber Aware; UNICEF child online protection resources"
  },
  {
    id: "data-detectives",
    tag: "MATHEMATICS & DATA",
    title: "Become a data detective",
    img: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=900&q=80",
    intro: "Data is information we collect to answer questions. Organising data carefully helps us notice patterns, compare results and make decisions based on evidence rather than guesses.",
    steps: [
      ["Start with a clear question", "A useful investigation begins with a question that can be answered using information. For example: which fruit do learners in a class choose most often? Decide exactly what you will count."],
      ["Collect information fairly", "Use the same question and method for everyone. Record each answer once, avoid collecting names when they are not needed and check that your sample is large enough for the question."],
      ["Organise the results", "A tally chart records each response with marks grouped in fives. A frequency table shows how many times each answer occurred. Labels and totals make the information easier to check."],
      ["Choose a useful display", "A bar chart compares categories using bars of equal width and a consistent scale. A line graph is often useful for showing how a value changes over time. Always label the axes."],
      ["Explain what the data can and cannot say", "Describe the largest and smallest values, compare categories and look for patterns. A small or biased sample may not represent everyone. A pattern does not automatically prove that one thing caused another."]
    ],
    try: "Ask five willing people a non-private question, such as which of three fruits they prefer. Make a tally chart, draw a labelled bar chart and write one conclusion plus one limitation.",
    q: "What should a good bar chart include?",
    opts: ["Unlabelled bars and no scale", "Clear category labels and a consistent scale", "Only a title with no values"],
    a: 1,
    why: "Labels and a consistent scale let readers understand what each bar represents and compare the values accurately.",
    src: "England National Curriculum: Mathematics; NRICH Mathematics; NERDC Mathematics curriculum"
  },
  {
    id: "climate-resilience",
    tag: "EARTH SCIENCE & GEOGRAPHY",
    title: "Climate, communities and resilience",
    img: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=900&q=80",
    intro: "Climate describes long-term patterns in weather. Communities can use observation, science and careful planning to reduce risks from heat, heavy rain, drought and other environmental changes.",
    steps: [
      ["Weather and climate are different", "Weather describes conditions over a short period, such as today's rainfall. Climate describes patterns measured over many years. One unusual day cannot explain a whole climate."],
      ["Understand local risks", "Different places face different environmental challenges. Some Nigerian communities experience seasonal flooding, while others must plan for dry periods, heat or changing rainfall. Local evidence matters."],
      ["Healthy ecosystems help", "Wetlands can store some floodwater, trees provide shade and roots help hold soil, while healthy soils absorb and store water. Natural systems can reduce some risks, although they cannot prevent every extreme event."],
      ["Plan and prepare safely", "Communities use weather forecasts, drainage maintenance, safe building plans, early warnings and evacuation guidance to reduce harm. During a flood, never walk or play in moving floodwater."],
      ["Measure whether a solution works", "A useful plan has a clear goal and evidence. Compare observations before and after an action, consider who benefits and who may be left out, then improve the plan."]
    ],
    try: "Draw a safe, imaginary neighbourhood map. Mark a school, homes, green spaces and a safe route to higher ground. Add two ideas that could help the community prepare for heavy rain.",
    q: "Why might a healthy wetland help a community?",
    opts: ["It can store some water and support wildlife", "It guarantees floods can never happen", "It makes weather forecasts unnecessary"],
    a: 0,
    why: "Wetlands can temporarily store water and support ecosystems, which may reduce some flood impacts. They do not remove all flood risk.",
    src: "Nigerian Meteorological Agency (NiMet); UN Environment Programme; Met Office climate education"
  },
  {
    id: "engineering-design",
    tag: "DESIGN & TECHNOLOGY",
    title: "Think, build, test and improve",
    img: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=900&q=80",
    intro: "Engineering turns ideas into solutions. Engineers understand a problem, plan a design, build a model, test it and improve it using evidence.",
    steps: [
      ["Understand the problem", "A design challenge needs a clear goal and limits. Ask who will use the solution, what it must do, what materials are available and what safety rules matter."],
      ["Imagine more than one idea", "Sketch several possible solutions before choosing one. Compare how well each idea meets the goal, how much material it needs and whether it can be built safely."],
      ["Make a simple prototype", "A prototype is an early model used to explore an idea. Label the parts and make only the changes needed for the test. Use child-safe materials and ask an adult to supervise tools."],
      ["Test fairly and record results", "Change one feature at a time where possible. Keep other conditions similar, measure what happens and write down results rather than relying on memory."],
      ["Improve using evidence", "A test may reveal a weakness. Explain what happened, choose one improvement and test again. Engineers often repeat this cycle because a first design is rarely perfect."]
    ],
    try: "Build a paper bridge between two books using paper only. Predict how many coins it can hold, test it with an adult nearby, record the result and try one different fold.",
    q: "What is the main purpose of a prototype?",
    opts: ["To test and improve an idea", "To prove the first design is perfect", "To avoid measuring results"],
    a: 0,
    why: "A prototype is an early model that helps people test a design, learn from results and make improvements.",
    src: "England National Curriculum: Design and Technology; NERDC Basic Science and Technology curriculum"
  },
  {
    id: "nigerian-ecosystems",
    tag: "NIGERIAN GEOGRAPHY & ECOLOGY",
    title: "Explore Nigeria's living landscapes",
    img: "https://images.unsplash.com/photo-1472396961693-142e6e269027?w=900&q=80",
    intro: "Nigeria contains many habitats, including mangroves, freshwater wetlands, tropical forests, grasslands and savanna. Each habitat supports living things adapted to its conditions.",
    steps: [
      ["Find the habitat on a map", "Nigeria's southern coast includes mangrove and freshwater wetlands. Forests occur in parts of the south, while savanna landscapes cover large areas farther inland and north."],
      ["Notice what makes each place different", "Habitats differ in rainfall, temperature, soil, water and vegetation. These conditions influence which plants and animals can live there."],
      ["Follow the connections", "Plants capture energy from sunlight. Herbivores feed on plants, predators feed on other animals and decomposers recycle nutrients. These relationships form food webs."],
      ["Understand pressures on habitats", "Pollution, land-use change, overfishing, unsustainable hunting and habitat fragmentation can affect biodiversity. The effects may spread through food webs and local livelihoods."],
      ["Choose conservation actions carefully", "Protecting habitats, restoring native vegetation, reducing waste and supporting sustainable resource use can help. Conservation plans should listen to local communities and use reliable evidence."]
    ],
    try: "Choose one Nigerian habitat. Make a mini food web with at least four organisms, then identify one pressure on that habitat and one realistic conservation action.",
    q: "What does biodiversity describe?",
    opts: ["The variety of living things", "The number of roads in a city", "Only the weather on one day"],
    a: 0,
    why: "Biodiversity means the variety of life, including different species, genes and ecosystems.",
    src: "National Park Service biodiversity education; Nigerian Conservation Foundation; NERDC Basic Science and Technology curriculum"
  },
  {
    id: "creative-economics",
    tag: "MONEY, ENTERPRISE & MATHEMATICS",
    title: "From a small idea to a useful enterprise",
    img: "https://images.unsplash.com/photo-1556761175-b413da4baf72?w=900&q=80",
    intro: "An enterprise uses skills, resources and planning to provide something useful. Understanding costs, prices, customers and responsible choices helps people turn an idea into a realistic project.",
    steps: [
      ["Find a real need", "A useful idea begins with a problem people want solved. Ask questions respectfully and do not assume everyone has the same needs or preferences."],
      ["List resources and costs", "Materials, time, transport and packaging can all affect the cost of a project. Separate one-time costs from costs that happen each time an item is made."],
      ["Set a sensible price", "Revenue is the money received from sales. Profit is what remains after costs are subtracted from revenue. A project can sell many items and still lose money if costs are too high."],
      ["Plan, save and keep records", "A simple budget estimates money coming in and going out. A record of purchases and sales helps check whether the plan is working. Never use someone else's money or payment details without permission."],
      ["Act fairly and improve", "A responsible enterprise is honest about what it offers, respects customers, avoids waste and follows adult guidance and local rules. Feedback can help improve the product or service."]
    ],
    try: "Plan a pretend school stationery stand with three products. Choose fair example prices, calculate the cost of buying stock and estimate revenue and profit for five sales. Use imaginary money only.",
    q: "How do you calculate profit in a simple sales activity?",
    opts: ["Costs minus revenue", "Revenue minus costs", "Revenue plus costs"],
    a: 1,
    why: "Profit is calculated by subtracting total costs from revenue. If costs are higher than revenue, the result is a loss.",
    src: "Central Bank of Nigeria financial literacy resources; England National Curriculum: Mathematics"
  }
] as const;
