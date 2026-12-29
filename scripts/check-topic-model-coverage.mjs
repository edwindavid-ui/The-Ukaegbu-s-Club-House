import { readFileSync } from "node:fs";

const lessonFiles = [
  "src/content.ts",
  "src/curriculum.ts",
  "src/phase-five-content.ts",
  "src/phase-six-content.ts",
];
const ids = new Set();

for (const file of lessonFiles) {
  const source = readFileSync(file, "utf8");
  for (const match of source.matchAll(/\bid\s*:\s*['"]([^'"]+)['"]/g)) {
    ids.add(match[1]);
  }
}

const modelSource = readFileSync("src/TopicScene3D.tsx", "utf8");
const mappedIds = new Set(
  [...modelSource.matchAll(/lessonId\s*===\s*['"]([^'"]+)['"]/g)].map(match => match[1])
);
const continuousFrameIds = ["water", "weather", "space", "electricity", "circuit", "forces", "machines", "materials", "health", "health-body"];
const continuousFrameDeclaration = modelSource.slice(modelSource.indexOf("const continuousModel = [")).split(";")[0];
const configuredContinuousFrames = new Set([...continuousFrameDeclaration.matchAll(/"([^"]+)"/g)].map(match => match[1]));
const missingContinuousFrames = continuousFrameIds.filter(id => !configuredContinuousFrames.has(id));
const demandLoopMissing = !modelSource.includes('frameloop={reducedMotion || !modelVisible || (!continuousModel && !autoRotate) ? "demand" : "always"}');
const autoRotateDemandMissing = !modelSource.includes("(!continuousModel && !autoRotate)");
const missing = [...ids].filter(id => !mappedIds.has(id));
const accuracyNotes = modelSource.slice(modelSource.indexOf("function modelAccuracyNote"), modelSource.indexOf("export default function TopicScene3D"));
const requiredAccuracyTopics = ["water-cycle", "plant-growth", "planet", "feeding pathway", "friction", "switch state", "flood-resilience"];
const missingAccuracyNotes = requiredAccuracyTopics.filter(topic => !accuracyNotes.toLowerCase().includes(topic.toLowerCase()));
const forcesModel = modelSource.slice(modelSource.indexOf("function ForcesModel"), modelSource.indexOf("function EnergyArrow"));
const normalForcePointsAwayFromSlope = forcesModel.includes('end={[.46,.66,0]}');
const weightPointsDown = forcesModel.includes('end={[0,-.82,0]}');
const missingForceDirectionChecks = !normalForcePointsAwayFromSlope || !weightPointsDown;
const dedicatedModels = new Map([
  ["climate-resilience", "ClimateModel"],
  ["evidence-lab", "EvidenceModel"],
  ["digital-citizenship", "PrivacyModel"],
]);
const incorrectDedicatedModels = [...dedicatedModels].filter(([id, component]) => {
  const pattern = `if\\s*\\(lessonId\\s*===\\s*["']${id}["']\\)\\s*return\\s*<${component}\\b`;
  return !new RegExp(pattern).test(modelSource);
});

if (missing.length || incorrectDedicatedModels.length || missingAccuracyNotes.length || missingContinuousFrames.length || demandLoopMissing || autoRotateDemandMissing || missingForceDirectionChecks) {
  if (missing.length) console.error("Lessons without a 3D model mapping:", missing.join(", "));
  if (missingContinuousFrames.length) console.error("Animated lesson models missing from the continuous render budget:", missingContinuousFrames.join(", "));
  if (missingAccuracyNotes.length) console.error("Required model accuracy caveats are missing:", missingAccuracyNotes.join(", "));
  if (missingForceDirectionChecks) console.error("Forces model must show weight downward and the normal reaction away from the inclined surface.");
  if (demandLoopMissing) console.error("Static lesson models must use the on-demand render loop.");
  if (autoRotateDemandMissing) console.error("Auto-rotate must keep the render loop continuous while enabled.");
  if (incorrectDedicatedModels.length) {
    console.error("Dedicated lesson model mapping mismatch:", incorrectDedicatedModels.map(([id, component]) => `${id} → ${component}`).join(", "));
  }
  process.exit(1);
}

console.log(`3D mapping audit passed: ${ids.size} current curriculum lesson IDs have explicit model mappings; accuracy caveats cover the major science and interactive-model categories. This automated check does not certify scientific accuracy or bespoke geometry.`);
