export type TopicVocabularyItem = { term: string; little: string; older: string };

export const topicVocabulary: Record<string, TopicVocabularyItem[]> = {
  water: [
    { term: "Evaporation", little: "When liquid water warms up and changes into an invisible gas.", older: "The change of liquid water into water vapour at a surface, powered by energy." },
    { term: "Condensation", little: "When water vapour cools and becomes tiny drops of water.", older: "The change of water vapour into liquid droplets or ice when air cools to saturation." },
    { term: "Precipitation", little: "Water that falls from clouds as rain, snow or hail.", older: "Water released from clouds to Earth's surface in liquid or frozen form." },
  ],
  plants: [
    { term: "Germination", little: "The moment a seed starts to grow.", older: "The process in which a viable seed resumes growth and develops into a seedling." },
    { term: "Photosynthesis", little: "How green plants use sunlight to make their own food.", older: "The process that uses light energy to turn carbon dioxide and water into sugars." },
    { term: "Roots", little: "The parts that hold a plant in the soil and take in water.", older: "Plant structures that anchor the organism and absorb water and mineral ions." },
  ],
  space: [
    { term: "Orbit", little: "The path one object follows around another in space.", older: "A curved path around a body, maintained mainly by gravity and motion." },
    { term: "Rotation", little: "When a planet spins around like a top.", older: "The turning of a body around its own axis." },
    { term: "Galaxy", little: "A huge family of stars, gas and dust in space.", older: "A gravitationally bound system containing stars, stellar remnants, gas, dust and dark matter." },
  ],
  foodweb: [
    { term: "Producer", little: "A living thing, such as a plant, that makes its own food.", older: "An organism that makes organic food, usually using energy from sunlight." },
    { term: "Consumer", little: "An animal that gets energy by eating plants or other animals.", older: "An organism that obtains energy by feeding on other organisms." },
    { term: "Decomposer", little: "A fungus or tiny living thing that breaks down dead material.", older: "An organism, often a fungus or bacterium, that recycles nutrients from dead matter." },
  ],
  fractions: [
    { term: "Numerator", little: "The top number in a fraction. It tells how many parts we count.", older: "The number above the fraction bar, showing the selected number of equal parts." },
    { term: "Denominator", little: "The bottom number. It tells how many equal parts make the whole.", older: "The number below the fraction bar, defining the number of equal parts in one whole." },
    { term: "Equivalent", little: "Two fractions that show the same amount.", older: "Fractions with different forms but equal numerical value." },
  ],
  nigeria: [
    { term: "Landscape", little: "The natural features we can see in a place.", older: "The visible physical features of an area, including landforms, water and vegetation." },
    { term: "Ecosystem", little: "Living things and the place they live, all connected.", older: "A community of organisms interacting with each other and their physical environment." },
    { term: "Diversity", little: "The many different kinds of people, plants, animals and places.", older: "The variety of living organisms, cultures or physical features within a region." },
  ],
  electricity: [
    { term: "Circuit", little: "A complete path that lets electricity flow.", older: "A closed conducting path through which electric current can travel." },
    { term: "Current", little: "The flow of electric charge through a circuit.", older: "The rate at which electric charge passes a point in a circuit." },
    { term: "Conductor", little: "A material that allows electricity to pass through easily.", older: "A material containing mobile charge carriers that allow electric current to flow." },
  ],
  weather: [
    { term: "Atmosphere", little: "The blanket of gases surrounding Earth.", older: "The layer of gases held around Earth by gravity." },
    { term: "Forecast", little: "A prediction about the weather.", older: "An evidence-based prediction of future atmospheric conditions." },
    { term: "Humidity", little: "How much water vapour is in the air.", older: "The amount of water vapour present in air, often expressed as relative humidity." },
  ],
  forces: [
    { term: "Force", little: "A push or pull that can change how something moves.", older: "An interaction that can change an object's motion or shape." },
    { term: "Friction", little: "A force that resists movement when surfaces rub together.", older: "A contact force that opposes relative motion between surfaces." },
    { term: "Gravity", little: "The force that pulls objects towards one another.", older: "The attractive interaction between masses; near Earth it gives objects weight." },
  ],
  materials: [
    { term: "Property", little: "A feature we can notice, such as colour, hardness or flexibility.", older: "A measurable or observable characteristic used to describe and compare a material." },
    { term: "Solid", little: "A state of matter that keeps its own shape.", older: "A state of matter with a fixed volume and shape under ordinary conditions." },
    { term: "Reversible change", little: "A change that can be changed back again.", older: "A physical change in which the original material can be recovered without forming a new substance." },
  ],
  money: [
    { term: "Budget", little: "A plan for how to use money.", older: "A plan that compares expected income with spending over a period." },
    { term: "Saving", little: "Keeping some money for something you may need later.", older: "Setting aside part of available money for future needs or goals." },
    { term: "Needs and wants", little: "Needs help us live; wants are extra things we would like.", older: "Needs are essential for wellbeing; wants are desirable but not essential." },
  ],
  coding: [
    { term: "Algorithm", little: "A set of steps that tells a computer what to do.", older: "A finite, ordered procedure for solving a problem or completing a task." },
    { term: "Sequence", little: "Putting instructions in the right order.", older: "An ordered series of instructions or operations in a program." },
    { term: "Debugging", little: "Finding and fixing mistakes in a program.", older: "The systematic process of identifying, isolating and correcting software defects." },
  ],
  history: [
    { term: "Source", little: "Something that gives us clues about the past.", older: "A record or object used as evidence when investigating the past." },
    { term: "Timeline", little: "A line that puts events in the order they happened.", older: "A visual representation of events arranged chronologically." },
    { term: "Evidence", little: "Information that helps us decide what may have happened.", older: "Information from sources that supports or challenges a historical interpretation." },
  ],
  animals: [
    { term: "Habitat", little: "The natural home of a plant or animal.", older: "The environment that provides an organism with the resources it needs to survive." },
    { term: "Adaptation", little: "A feature that helps a living thing survive in its home.", older: "An inherited characteristic that improves survival or reproduction in a particular environment." },
    { term: "Biodiversity", little: "The variety of living things in a place.", older: "The variety of life at genetic, species and ecosystem levels." },
  ],
  shapes: [
    { term: "Polygon", little: "A flat shape made with straight sides.", older: "A closed two-dimensional figure formed from straight line segments." },
    { term: "Symmetry", little: "When two parts match like a reflection.", older: "A property in which a shape remains unchanged under a reflection, rotation or translation." },
    { term: "Angle", little: "The turn or space between two lines that meet.", older: "The measure of rotation between two rays sharing a common endpoint." },
  ],
  stories: [
    { term: "Character", little: "A person or creature in a story.", older: "A person, animal or figure whose actions and choices shape a narrative." },
    { term: "Setting", little: "Where and when a story happens.", older: "The time, place and social environment in which a narrative takes place." },
    { term: "Plot", little: "The events that happen in a story.", older: "The structured sequence of events and conflicts in a narrative." },
  ],
  measurement: [
    { term: "Unit", little: "A standard amount we use to measure something.", older: "A defined quantity used as a reference when measuring a physical quantity." },
    { term: "Estimate", little: "A sensible guess that is close to the answer.", older: "An approximate value based on available information and reasoning." },
    { term: "Precision", little: "How close repeated measurements are to one another.", older: "The closeness of agreement among repeated measurements under unchanged conditions." },
  ],
  citizenship: [
    { term: "Community", little: "People who live, work or learn together.", older: "A group connected by place, shared interests or responsibilities." },
    { term: "Responsibility", little: "A duty to make helpful and thoughtful choices.", older: "An obligation to act carefully and accept the consequences of one's actions." },
    { term: "Rights", little: "Freedoms and protections people should have.", older: "Entitlements and protections recognised by laws and shared civic principles." },
  ],
  health: [
    { term: "Nutrition", little: "Getting the food and nutrients our bodies need.", older: "The process by which organisms obtain and use nutrients for growth and health." },
    { term: "Hygiene", little: "Habits that help keep our bodies and surroundings clean.", older: "Practices that reduce exposure to harmful microbes and support health." },
    { term: "Wellbeing", little: "Feeling safe, healthy and supported.", older: "A broad state of physical, mental and social health." },
  ],
  engineering: [
    { term: "Prototype", little: "A first model we make to test an idea.", older: "An early version of a design built to evaluate function and identify improvements." },
    { term: "Design", little: "A plan for how something will work.", older: "A structured plan that translates a problem or need into a proposed solution." },
    { term: "Test", little: "Trying something out to see what works.", older: "A controlled evaluation used to measure performance against requirements." },
  ],
  music: [
    { term: "Rhythm", little: "The pattern of long and short sounds.", older: "The organisation of sound and silence through time." },
    { term: "Melody", little: "A tune made from notes played one after another.", older: "A sequence of pitches perceived as a coherent musical line." },
    { term: "Tempo", little: "How fast or slow music is played.", older: "The speed of a musical performance, usually measured in beats per minute." },
  ],
  french: [
    { term: "Bonjour", little: "A friendly French word meaning hello or good morning.", older: "A standard French greeting used during the day." },
    { term: "Merci", little: "The French word for thank you.", older: "A common expression of gratitude in French." },
    { term: "Au revoir", little: "A French way to say goodbye.", older: "A conventional French farewell meaning until we meet again." },
  ],
  art: [
    { term: "Texture", little: "How a surface looks or feels.", older: "The actual or implied surface quality of an artwork." },
    { term: "Contrast", little: "A noticeable difference, like light and dark.", older: "The use of differences in value, colour, shape or texture to create emphasis." },
    { term: "Composition", little: "How the parts of a picture are arranged.", older: "The deliberate organisation of visual elements within an artwork." },
  ],
  movement: [
    { term: "Balance", little: "Keeping your body steady.", older: "The ability to maintain control of body position while still or moving." },
    { term: "Coordination", little: "Making different body parts work together.", older: "The efficient integration of movements from multiple body parts." },
    { term: "Stamina", little: "Having energy to keep going during activity.", older: "The capacity to sustain physical or mental effort over time." },
  ],
  farming: [
    { term: "Crop", little: "A plant that people grow for food or useful materials.", older: "A cultivated plant grown on a large scale for food, fibre or other uses." },
    { term: "Soil", little: "The top layer of Earth where many plants grow.", older: "A mixture of minerals, organic matter, water, air and living organisms that supports plant growth." },
    { term: "Irrigation", little: "Giving water to crops when rain is not enough.", older: "The controlled supply of water to agricultural land." },
  ],
  languages: [
    { term: "Syllable", little: "A beat or sound part in a word.", older: "A unit of pronunciation organised around a vowel sound." },
    { term: "Synonym", little: "A word that has a similar meaning to another word.", older: "A word or phrase with the same or nearly the same meaning as another." },
    { term: "Punctuation", little: "Marks that help make writing clear.", older: "A system of written marks that clarifies sentence structure and meaning." },
  ],
};
