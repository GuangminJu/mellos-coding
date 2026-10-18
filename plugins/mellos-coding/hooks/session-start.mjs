import { caseList } from "./cases.mjs";

process.stdout.write(
  JSON.stringify({ hookSpecificOutput: { hookEventName: "SessionStart", additionalContext: caseList() } })
);
