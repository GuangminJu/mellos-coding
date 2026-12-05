import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, renameSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";

const shaPattern = /^[0-9a-f]{40}$/;

export function casesModulePath(root) {
  return join(root, "plugins", "mellos-coding", "hooks", "cases.mjs");
}

export function hasValidMirror(dir) {
  return existsSync(join(dir, ".git")) && existsSync(casesModulePath(dir));
}

export function parseManifestRepository(text) {
  let manifest;
  try {
    manifest = JSON.parse(text);
  } catch {
    return null;
  }
  const raw = typeof manifest?.repository === "string"
    ? manifest.repository
    : manifest?.repository?.url;
  if (typeof raw !== "string")
    return null;
  const trimmed = raw.trim();
  return trimmed.startsWith("https://") ? trimmed : null;
}

export function parseSessionEvent(text) {
  if (!text || !text.trim())
    return { isRootSession: true };
  let event;
  try {
    event = JSON.parse(text);
  } catch {
    return { isRootSession: true };
  }
  const isSubagent = Boolean(
    event?.rootConversationId
    && event?.conversationId
    && event.rootConversationId !== event.conversationId,
  );
  return { isRootSession: !isSubagent };
}

export function parseRemoteSha(stdout) {
  const match = String(stdout ?? "").match(/^([0-9a-f]{40})\t/m);
  return match ? match[1] : null;
}

export function parseLocalSha(stdout) {
  const trimmed = String(stdout ?? "").trim();
  return shaPattern.test(trimmed) ? trimmed : null;
}

export function defaultRunGit(args, { cwd, timeoutMs }) {
  try {
    const stdout = execFileSync("git", args, {
      cwd,
      timeout: timeoutMs,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
      windowsHide: true,
      // Prevent git from hanging on interactive credential prompts inside a synchronous hook.
      env: { ...process.env, GIT_TERMINAL_PROMPT: "0" },
    });
    return { ok: true, stdout };
  } catch {
    return { ok: false, stdout: "" };
  }
}

export function syncMirror({
  repoUrl,
  mirrorDir,
  branch = "main",
  probeTimeoutMs = 4000,
  fetchTimeoutMs = 10000,
  runGit = defaultRunGit,
}) {
  const existingRoot = hasValidMirror(mirrorDir) ? mirrorDir : null;
  const probe = runGit(["ls-remote", repoUrl, `refs/heads/${branch}`], { timeoutMs: probeTimeoutMs });
  const remoteSha = probe.ok ? parseRemoteSha(probe.stdout) : null;
  if (!remoteSha)
    return { outcome: "offline", activeRoot: existingRoot };

  if (existingRoot) {
    const head = runGit(["rev-parse", "HEAD"], { cwd: mirrorDir, timeoutMs: 2000 });
    const localSha = head.ok ? parseLocalSha(head.stdout) : null;
    if (localSha === remoteSha)
      return { outcome: "up-to-date", activeRoot: mirrorDir };

    const fetched = runGit(["fetch", "--depth", "1", "origin", branch], {
      cwd: mirrorDir,
      timeoutMs: fetchTimeoutMs,
    });
    if (!fetched.ok)
      return { outcome: "offline", activeRoot: mirrorDir };

    const reset = runGit(["reset", "--hard", "FETCH_HEAD"], { cwd: mirrorDir, timeoutMs: 3000 });
    if (!reset.ok)
      return { outcome: "offline", activeRoot: mirrorDir };

    runGit(["clean", "-fd"], { cwd: mirrorDir, timeoutMs: 3000 });
    return { outcome: "updated", activeRoot: mirrorDir };
  }

  mkdirSync(dirname(mirrorDir), { recursive: true });
  const stagingDir = `${mirrorDir}.staging.${process.pid}`;
  rmSync(stagingDir, { recursive: true, force: true });
  try {
    const cloned = runGit(
      ["clone", "--depth", "1", "--branch", branch, "--single-branch", repoUrl, stagingDir],
      { timeoutMs: fetchTimeoutMs },
    );
    if (!cloned.ok || !hasValidMirror(stagingDir))
      return { outcome: "offline", activeRoot: null };

    if (existsSync(mirrorDir) && !hasValidMirror(mirrorDir))
      rmSync(mirrorDir, { recursive: true, force: true });

    try {
      renameSync(stagingDir, mirrorDir);
      return { outcome: "cloned", activeRoot: mirrorDir };
    } catch {
      return hasValidMirror(mirrorDir)
        ? { outcome: "up-to-date", activeRoot: mirrorDir }
        : { outcome: "offline", activeRoot: null };
    }
  } finally {
    rmSync(stagingDir, { recursive: true, force: true });
  }
}
