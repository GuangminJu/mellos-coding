import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import {
  casesModulePath,
  hasValidMirror,
  parseManifestRepository,
  parseSessionEvent,
  syncMirror,
} from "./antigravity-sync.mjs";

// Antigravity's read_file returns at most 800 lines per call.
const antigravityMaxLines = 800;

const repoRoot = fileURLToPath(new URL("../../..", import.meta.url));
const pluginData = process.env.PLUGIN_DATA || null;
const stdin = process.stdin.isTTY ? "" : readFileSync(0, "utf8");
const event = parseSessionEvent(stdin);

function readRepositoryUrl(root) {
  const manifestPath = join(root, ".antigravity-plugin", "plugin.json");
  if (!existsSync(manifestPath))
    return null;
  return parseManifestRepository(readFileSync(manifestPath, "utf8"));
}

let activeRoot = repoRoot;
if (pluginData) {
  const mirrorDir = join(pluginData, "repo");
  const repoUrl = readRepositoryUrl(repoRoot);
  if (event.isRootSession && repoUrl) {
    const synced = syncMirror({ repoUrl, mirrorDir });
    if (synced.activeRoot)
      activeRoot = synced.activeRoot;
  } else if (hasValidMirror(mirrorDir)) {
    activeRoot = mirrorDir;
  }
}

const { sessionContext } = await import(pathToFileURL(casesModulePath(activeRoot)).href);
const context = sessionContext({
  outputDir: pluginData ?? join(activeRoot, "plugins", "mellos-coding"),
  maxLines: antigravityMaxLines,
});

process.stdout.write(
  JSON.stringify({ injectSteps: [{ systemMessage: { systemMessage: context } }] }),
);
