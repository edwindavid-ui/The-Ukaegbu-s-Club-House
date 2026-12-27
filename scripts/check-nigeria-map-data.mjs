import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
const dataPath = new URL("../public/data/nigeria-states.geojson", import.meta.url);
const attributionPath = new URL("../docs/NIGERIA-MAP-DATA-SOURCES.md", import.meta.url);
const ecologyPath = new URL("../src/data/nigeria-ecological-zones.json", import.meta.url);
const licensePath = new URL("../public/data/nigeria-states-ODbL-1.0.txt", import.meta.url);
const data = JSON.parse(readFileSync(dataPath, "utf8"));
const attribution = readFileSync(attributionPath, "utf8");
const ecology = JSON.parse(readFileSync(ecologyPath, "utf8"));
const license = readFileSync(licensePath, "utf8");

const expectedStates = [
  "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa", "Benue",
  "Borno", "Cross River", "Delta", "Ebonyi", "Edo", "Ekiti", "Enugu",
  "Federal Capital Territory", "Gombe", "Imo", "Jigawa", "Kaduna", "Kano",
  "Katsina", "Kebbi", "Kogi", "Kwara", "Lagos", "Nasarawa", "Niger", "Ogun",
  "Ondo", "Osun", "Oyo", "Plateau", "Rivers", "Sokoto", "Taraba", "Yobe", "Zamfara"
];

assert.equal(data.type, "FeatureCollection");
assert.equal(data.features.length, 37, "Expected 36 states plus FCT");
const names = data.features.map(feature => feature.properties?.name);
assert.equal(new Set(names).size, 37, "State names must be unique");
for (const name of expectedStates) assert.ok(names.includes(name), `Missing state/territory: ${name}`);
assert.ok(!names.includes("Nassarawa"), "Use the official spelling Nasarawa");

let coordinateCount = 0;
const visitRing = ring => {
  assert.ok(Array.isArray(ring) && ring.length >= 4, "Polygon rings need at least four coordinates");
  assert.deepEqual(ring[0], ring[ring.length - 1], "Polygon rings must be closed");
  for (const coordinate of ring) {
    assert.ok(Number.isFinite(coordinate[0]) && Number.isFinite(coordinate[1]), "Coordinates must be finite");
    assert.ok(coordinate[0] >= 2.4 && coordinate[0] <= 15.0, "Longitude is outside the Nigeria map extent");
    assert.ok(coordinate[1] >= 3.8 && coordinate[1] <= 14.2, "Latitude is outside the Nigeria map extent");
    coordinateCount += 1;
  }
};
for (const feature of data.features) {
  const geometry = feature.geometry;
  assert.ok(["Polygon", "MultiPolygon"].includes(geometry?.type), "Expected Polygon or MultiPolygon geometry");
  const polygons = geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates;
  for (const polygon of polygons) for (const ring of polygon) visitRing(ring);
}

const bytes = statSync(dataPath).size;
assert.ok(bytes <= 220_000, `Map data should stay under 220 KB; got ${bytes}`);
assert.ok((attribution.includes("ODbL") && attribution.includes("1.0")), "Map source attribution must name the database licence");
assert.ok(license.includes("ODbL"), "Include the ODbL licence text");
assert.equal(ecology.zones.length, 7, "Expected six predominant zones plus Mid Altitude/Jos Plateau");
assert.ok(ecology.sourceUrl.includes("naerls.gov.ng"), "Ecological-zone classification must cite NAERLS");
const zoneStates = ecology.zones.flatMap(zone => {
  assert.match(zone.color, /^#[0-9a-fA-F]{6}$/, `Invalid zone color for ${zone.name}`);
  return zone.states;
});
assert.equal(zoneStates.length, 37, "Each of the 36 states and FCT needs one predominant-zone outline color");
assert.equal(new Set(zoneStates).size, 37, "Each state/territory must have exactly one predominant zone");
for (const name of zoneStates) assert.ok(names.includes(name), `Zone classification references unknown state: ${name}`);
assert.ok(attribution.includes("NAERLS") && attribution.includes("FAO"), "Ecological-zone sources must be documented");


console.log(`Nigeria map data OK: ${data.features.length} ADM1 features, ${coordinateCount} coordinates, ${bytes} bytes.`);
