import { readFileSync } from "node:fs";
import { Script } from "node:vm";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const html = readFileSync(resolve(root, "index.html"), "utf8");

const ids = [...html.matchAll(/\bid=["']([^"']+)["']/g)].map((m) => m[1]);
const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
if (duplicates.length) {
  throw new Error(`Duplicate HTML IDs: ${[...new Set(duplicates)].join(", ")}`);
}

const idSet = new Set(ids);
const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)]
  .map((m) => m[1])
  .filter((source) => source.trim());

if (!scripts.length) throw new Error("No inline JavaScript found");

scripts.forEach((source, index) => {
  new Script(source, { filename: `index.html:inline-script-${index + 1}` });
});

const staticRefs = [...html.matchAll(/\$\(\s*(['"])([^'"]+)\1\s*\)/g)]
  .map((m) => m[2]);
const missing = [...new Set(staticRefs.filter((id) => !idSet.has(id)))];
if (missing.length) {
  throw new Error(`JavaScript references missing HTML IDs: ${missing.join(", ")}`);
}

for (const required of ["video-input", "video-canvas", "timeline-track", "export-btn", "ratio-select"]) {
  if (!idSet.has(required)) throw new Error(`Required editor element missing: ${required}`);
}

console.log(`Vlog Studio smoke check passed: ${ids.length} unique IDs, ${scripts.length} inline script(s), ${staticRefs.length} static element references.`);
