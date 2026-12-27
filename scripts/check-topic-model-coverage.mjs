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
const missing = [...ids].filter(id => !mappedIds.has(id));
const dedicatedModels = new Map([
  ["climate-resilience", "ClimateModel"],
  ["evidence-lab", "EvidenceModel"],
  ["digital-citizenship", "PrivacyModel"],
]);
const incorrectDedicatedModels = [...dedicatedModels].filter(([id, component]) => {
  const pattern = `if\\s*\\(lessonId\\s*===\\s*["']${id}["']\\)\\s*return\\s*<${component}\\b`;
  return !new RegExp(pattern).test(modelSource);
});

if (missing.length || incorrectDedicatedModels.length) {
  if (missing.length) console.error("Lessons without a 3D model mapping:", missing.join(", "));
  if (incorrectDedicatedModels.length) {
    console.error("Dedicated lesson model mapping mismatch:", incorrectDedicatedModels.map(([id, component]) => `${id} → ${component}`).join(", "));
  }
  process.exit(1);
}

console.log(`3D curriculum coverage passed: ${ids.size} lesson IDs have model mappings; dedicated climate, evidence and digital-safety models are present.`);
