import * as NodeAssert from "node:assert/strict";
import { describe, it } from "vite-plus/test";

import {
  buildCodexAdditionalContext,
  CODEX_ADDITIONAL_CONTEXT_VALUE_MAX_BYTES,
} from "./CodexDeveloperInstructions.ts";

describe("buildCodexAdditionalContext", () => {
  describe.each([
    { model: "custom-model", modelName: "Custom 🦊 Model", reasoningEffort: "xhigh" },
  ])("with runtime $model", (runtime) => {
    it.each([{ browser: true, device: true }])(
      "keeps every entry within Codex's per-entry cap with tools %j",
      (availability) => {
        const context = buildCodexAdditionalContext(runtime, availability);

        for (const [key, entry] of Object.entries(context)) {
          // Codex counts ceil(UTF-8 bytes / 4) tokens, excluding keys and wrappers.
          const bytes = Buffer.byteLength(entry.value, "utf8");
          const limit = CODEX_ADDITIONAL_CONTEXT_VALUE_MAX_BYTES;
          NodeAssert.ok(
            bytes <= limit,
            `${key}: ${bytes} UTF-8 bytes exceeds Codex's ${limit}-byte per-entry cap by ${bytes - limit} bytes; split the instructions into separate entries to avoid silent truncation`,
          );
        }
      },
    );

    it("keeps PR linking, issue linking, and visuals opt-in by default and honors toggles", () => {
      const defaults = buildCodexAdditionalContext(runtime, { browser: true, device: false });
      NodeAssert.ok(defaults.t3_code_orchestration_01?.value.includes("orchestrator_capabilities"));
      NodeAssert.equal(defaults.t3_code_orchestration_03, undefined);
      NodeAssert.ok(!defaults.t3_code_runtime?.value.includes("<pull_request_linking>"));

      const allOn = buildCodexAdditionalContext(
        {
          ...runtime,
          agentInstructions: {
            orchestration: true,
            pullRequestLinking: true,
            issueLinking: true,
            visuals: true,
          },
        },
        { browser: true, device: false },
      );
      NodeAssert.ok(allOn.t3_code_orchestration_03?.value.includes("### Visuals and preview"));
      NodeAssert.ok(allOn.t3_code_runtime?.value.includes("<pull_request_linking>"));
      NodeAssert.ok(allOn.t3_code_runtime?.value.includes("link_issue"));

      const allOff = buildCodexAdditionalContext(
        {
          ...runtime,
          agentInstructions: {
            orchestration: false,
            pullRequestLinking: false,
            issueLinking: false,
            visuals: false,
          },
        },
        { browser: true, device: false },
      );
      NodeAssert.equal(allOff.t3_code_orchestration_01, undefined);
      NodeAssert.ok(!allOff.t3_code_runtime?.value.includes("<pull_request_linking>"));
    });
  });
});
