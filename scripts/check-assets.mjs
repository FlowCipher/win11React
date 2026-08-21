import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const publicDir = resolve(root, "public");
const missing = new Set();

const requirePublicAsset = (path, owner) => {
  if (!existsSync(resolve(publicDir, path))) {
    missing.add(`${path} (${owner})`);
  }
};

const appRegistry = readFileSync(resolve(root, "src/utils/apps.ts"), "utf8");
const appIcons = [
  ...appRegistry.matchAll(/\bicon:\s*["']([^"']+)["']/g),
].map((match) => match[1]);

for (const icon of new Set(appIcons)) {
  requirePublicAsset(`img/icon/${icon}.png`, "app registry");
}

const html = readFileSync(resolve(root, "index.html"), "utf8");
const documentAssets = [
  ...html.matchAll(/(?:href|src)=["']\.\/([^"']+)["']/g),
]
  .map((match) => match[1])
  .filter((path) => !path.startsWith("src/"));

for (const asset of documentAssets) {
  requirePublicAsset(asset, "index.html");
}

requirePublicAsset("img/asset/mixdef.jpg", "shared image fallback");

if (missing.size > 0) {
  console.error("Missing public assets:\n");
  for (const asset of missing) console.error(`- ${asset}`);
  process.exitCode = 1;
} else {
  console.log(
    `Verified ${new Set(appIcons).size} app icons and ${documentAssets.length + 1} shared document assets.`,
  );
}