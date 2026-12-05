import { mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const pluginRoot = fileURLToPath(new URL("../", import.meta.url));
const examplesRoot = join(pluginRoot, "examples");
// Claude Code's Read refuses more than 25,000 tokens at once; 69 KB of cases read as 29,049 tokens, so 45 KB stays near 19,000.
const partBudgetBytes = 45000;

function listDirectories(path) {
  return readdirSync(path, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);
}

function listFiles(path) {
  return readdirSync(path, { withFileTypes: true, recursive: true })
    .filter((entry) => entry.isFile())
    .map((entry) => relative(path, join(entry.parentPath, entry.name)).replaceAll("\\", "/"))
    .sort();
}

function readLines(path) {
  const lines = readFileSync(path, "utf8").split("\n");
  if (lines.at(-1) === "")
    lines.pop();
  return lines;
}

function readCases() {
  return listDirectories(examplesRoot).flatMap((topic) =>
    listDirectories(join(examplesRoot, topic)).map((name) => {
      const directory = join(examplesRoot, topic, name);
      const readme = readLines(join(directory, "README.md"));
      const code = listFiles(directory).filter((file) => file !== "README.md");
      return { id: `${topic}/${name}`, directory, readme, code };
    }));
}

function describeCase(theCase) {
  const text = theCase.readme.join("\n");
  const title = text.match(/^# (.+)$/m);
  const appliesWhen = text.match(/^\*\*Applies when:\*\* (.+)$/m);
  if (!title || !appliesWhen)
    throw new Error(`${theCase.id}/README.md needs a "# Title" line and an "**Applies when:**" line`);
  return `- ${theCase.id}: ${title[1]}. Applies when ${appliesWhen[1]}`;
}

function sectionHeader(theCase, file) {
  return `=== examples/${theCase.id}/${file} ===`;
}

function partName(number) {
  return `cases.bundle.${number}.md`;
}

function bundleLinkTarget(theCase, firstLines, target) {
  const [file, anchor] = target.split("#");
  const first = firstLines.get(file);
  if (first === undefined)
    throw new Error(`${theCase.id}/README.md links to ${target}, which is not a code file of the case`);
  if (anchor === undefined)
    return `#L${first}`;
  const lines = anchor.match(/^L(\d+)(?:-L(\d+))?$/);
  if (!lines)
    throw new Error(`${theCase.id}/README.md links to ${target}, whose anchor is not #Ln or #La-Lb`);
  const shift = (line) => `L${first + Number(line) - 1}`;
  return `#${shift(lines[1])}${lines[2] ? `-${shift(lines[2])}` : ""}`;
}

function bundleCase(theCase, headerLine) {
  const files = theCase.code.map((file) => ({ file, lines: readLines(join(theCase.directory, file)) }));
  const firstLines = new Map();
  let nextHeader = headerLine + 1 + theCase.readme.length;
  for (const { file, lines } of files) {
    firstLines.set(file, nextHeader + 1);
    nextHeader += 1 + lines.length;
  }
  const readme = theCase.readme.map((line) =>
    line.replace(/\]\(([^)]+)\)/g, (_, target) => `](${bundleLinkTarget(theCase, firstLines, target)})`));
  return [
    "",
    sectionHeader(theCase, "README.md"),
    ...readme,
    ...files.flatMap(({ file, lines }) => [sectionHeader(theCase, file), ...lines]),
  ];
}

function partPreamble(number) {
  return [
    `# Mellos Coding cases, part ${number}`,
    "",
    `Each case's README and code files, each under an "=== examples/<path> ===" line. README links point to lines of this file.`,
  ];
}

function textBytes(lines) {
  return Buffer.byteLength(lines.join("\n") + "\n");
}

function fitsPart(lines, added, maxLines) {
  return textBytes(lines) + textBytes(added) <= partBudgetBytes && lines.length + added.length <= maxLines;
}

function bundleParts(cases, maxLines = Infinity) {
  const parts = [];
  let lines = null;
  for (const theCase of cases) {
    let section = lines && bundleCase(theCase, lines.length + 2);
    if (!lines || !fitsPart(lines, section, maxLines)) {
      lines = partPreamble(parts.length + 1);
      parts.push(lines);
      section = bundleCase(theCase, lines.length + 2);
      if (!fitsPart(lines, section, maxLines))
        throw new Error(`${theCase.id} alone exceeds the ${partBudgetBytes}-byte / ${maxLines}-line part budget`);
    }
    lines.push(...section);
  }
  return parts.map((part) => part.join("\n") + "\n");
}

function removeStaleParts(outputDir, partCount) {
  for (const entry of readdirSync(outputDir, { withFileTypes: true })) {
    if (!entry.isFile())
      continue;
    const match = entry.name.match(/^cases\.bundle\.(\d+)\.md$/);
    if (match && Number(match[1]) > partCount)
      rmSync(join(outputDir, entry.name), { force: true });
  }
}

function writeParts(cases, outputDir, maxLines) {
  mkdirSync(outputDir, { recursive: true });
  const parts = bundleParts(cases, maxLines);
  const paths = parts.map((text, index) => {
    const path = join(outputDir, partName(index + 1));
    const staging = `${path}.${process.pid}`;
    writeFileSync(staging, text);
    renameSync(staging, path);
    return path;
  });
  removeStaleParts(outputDir, parts.length);
  return paths;
}

export function sessionContext({ outputDir = pluginRoot, maxLines = Infinity } = {}) {
  const cases = readCases();
  const parts = writeParts(cases, outputDir, maxLines);
  return [
    "The user keeps reference code cases showing how they want code designed (Mellos Coding).",
    "Before writing or changing any code, you must read the whole of each file below: together they hold the README and all code files of every case listed after them, and each README's links point to lines of its own file.",
    ...parts.map((path) => `- ${path}`),
    "The cases are C++; in other languages carry over the principles, not the C++ idioms.",
    "",
    ...cases.map(describeCase),
  ].join("\n");
}
