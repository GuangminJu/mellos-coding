import { sessionContext } from "../cases.mjs";

const CustomType = "mellos-coding.cases";

export default function sessionStart(pi) {
  pi.on("session_start", (_event, ctx) => {
    if (ctx.agent.kind === "sub")
      return;
    if (ctx.sessionManager.getBranch().some((entry) => entry.type === "custom_message" && entry.customType === CustomType))
      return;
    pi.sendMessage(
      { customType: CustomType, content: sessionContext(), display: false, attribution: "agent" },
      { deliverAs: "nextTurn" },
    );
  });
}
