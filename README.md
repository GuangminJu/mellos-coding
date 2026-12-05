# Mellos Coding

Personal reference code cases for Claude Code, omp, and Antigravity. At session start a hook lists every case with its title and when it applies, and writes every case's README and code files into a few `cases.bundle.<n>.md` parts; before writing code, the AI must read every part in full. Each part stays under the host's single-read size limit, and README links are rewritten to the part's own lines, so the AI reads the same text in a few calls instead of one call per file. A blind comparison of five reading requirements found this one gave the best and most consistent code; once the cases grow too many to read in full, revisit it.

## Cases

Each case is a folder `plugins/mellos-coding/examples/<topic>/<case>/` holding the code and a `README.md`. The hook reads two lines from that README, so both are required:

```markdown
# <Topic>: <Case>

**Applies when:** <the situation this case covers>.
```

The rest of the README names the net benefits in established terms, each linked to the lines that embody it, and marks demo-only details as illustrative.

## Install

```sh
claude plugin marketplace add GuangminJu/mellos-coding
claude plugin install mellos-coding@mellos-coding
```

omp reads the same catalog but loads `hooks/pre/` rather than `hooks/hooks.json`:

```sh
omp plugin marketplace add GuangminJu/mellos-coding
omp plugin install mellos-coding@mellos-coding
```

Antigravity reads `.antigravity-plugin/plugin.json` and the root `hooks.json`, so it installs directly from the repository URL:

```sh
agy plugin install https://github.com/GuangminJu/mellos-coding
```

## Publish

Add or edit a case folder, commit, and push to `main`. The Claude manifests carry no version, so Claude Code derives the installed version from the commit SHA; after a new commit, `claude plugin update mellos-coding@mellos-coding` (or marketplace auto-update) installs it, and it applies in the next session.

omp records `0.0.0` for a relative-source plugin, so refresh it explicitly:

```sh
omp plugin marketplace update mellos-coding
omp plugin install --force mellos-coding@mellos-coding
```

Antigravity does not auto-update GitHub-installed plugins on its own, so the Antigravity `SessionStart` hook syncs `origin/main` into `PLUGIN_DATA/repo` on each root session (falling back to the last synced or installed copy when offline) and loads the updated cases and bundler automatically on the next session.

Uncommitted edits are not picked up, even from a local-path marketplace.
