import { sessionContext } from "./cases.mjs";

process.stdout.write(
  JSON.stringify({ hookSpecificOutput: { hookEventName: "SessionStart", additionalContext: sessionContext() } })
);
