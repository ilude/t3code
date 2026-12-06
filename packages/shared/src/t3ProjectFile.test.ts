import * as Schema from "effect/Schema";
import { describe, expect, it } from "vite-plus/test";

import { T3ProjectFileFromJson } from "./t3ProjectFile.ts";

const decodeJson = Schema.decodeUnknownSync(T3ProjectFileFromJson);

describe("T3ProjectFileFromJson", () => {
  it("decodes lenient JSONC with comments and trailing commas", () => {
    const decoded = decodeJson(`{
      // team scripts
      "iconPath": "assets/logo.svg",
      "scripts": [
        { "name": "Dev", "command": "pnpm dev", "stopOnSettle": true, },
      ],
    }`);

    expect(decoded.iconPath).toBe("assets/logo.svg");
    expect(decoded.scripts?.[0]).toEqual({ name: "Dev", command: "pnpm dev", stopOnSettle: true });
  });

  it("decodes declarative agentInstructions toggles", () => {
    const decoded = decodeJson(`{
      "agentInstructions": {
        "orchestration": false,
        "pullRequestLinking": true,
        "issueLinking": false,
        "visuals": true
      }
    }`);

    expect(decoded.agentInstructions).toEqual({
      orchestration: false,
      pullRequestLinking: true,
      issueLinking: false,
      visuals: true,
    });
  });
});
