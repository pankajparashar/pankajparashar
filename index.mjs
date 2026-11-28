import { mkdir, copyFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const projectRoot = dirname(fileURLToPath(import.meta.url));
const outputDirectory = join(projectRoot, "public");
const assets = [
  ["site.html", "index.html"],
  ["terminal.css", "terminal.css"],
  ["terminal.js", "terminal.js"],
  ["fonts/OperatorCode-Regular.ttf", "fonts/OperatorCode-Regular.ttf"],
  ["fonts/OperatorMono-Bold.otf", "fonts/OperatorMono-Bold.otf"],
];

await mkdir(outputDirectory, { recursive: true });
await mkdir(join(outputDirectory, "fonts"), { recursive: true });
await Promise.all(
  assets.map(([source, destination]) =>
    copyFile(join(projectRoot, source), join(outputDirectory, destination)),
  ),
);

console.log(`Built terminal portfolio in ${outputDirectory}`);
