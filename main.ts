// DealSleuth — black-friday-deal-finder-01 entry (Node 22, standard library only).
//
// The site is the plain static files in app/ (index.html, style.css, three small
// ES modules, no build step, nothing loaded over the network), and the screenshots
// in screenshots/ are real renders of that site. This program hands both in: it
// copies app/ and screenshots/ from beside this file to /output and writes
// /output/dossier.json with buildDossier from the kit's vendored library.
// Leave vendor/makefun-frontend.ts exactly as the kit shipped it: the scorer
// rebuilds the dossier with its own copy and compares the two byte for byte.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(out, { recursive: true });
cpSync(join(here, "app"), join(out, "app"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true });
if (existsSync(join(here, "screenshots"))) {
  cpSync(join(here, "screenshots"), join(out, "screenshots"), { recursive: true });
}

// The scorer's own caps: only text_max_bytes shapes the bytes; the others refuse
// an entry the scorer would refuse (more than 4 screenshots or one over 256 KiB;
// more than 993 files and directories in app/ or 16 MiB of app files).
const dossierPath = join(out, "dossier.json");
writeFileSync(
  dossierPath,
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  })
);

// Fail loudly instead of handing in a broken dossier: read it back and make
// sure it parses and is non-empty, then report what was written.
const dossier = JSON.parse(readFileSync(dossierPath, "utf8"));
if (typeof dossier.text !== "string" || dossier.text.length === 0) {
  throw new Error("dossier.json is empty after buildDossier");
}
const appFiles = readdirSync(join(out, "app"));
const shotFiles = readdirSync(join(out, "screenshots"));
console.log(
  `DealSleuth hand-in ready: ${appFiles.length} app files, ` +
    `${shotFiles.length} screenshots, dossier ${statSync(dossierPath).size} bytes`
);
