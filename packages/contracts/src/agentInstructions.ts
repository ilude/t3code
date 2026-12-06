export const AGENT_INSTRUCTION_KEYS = [
  "orchestration",
  "pullRequestLinking",
  "issueLinking",
  "visuals",
] as const;
export type AgentInstructionKey = (typeof AGENT_INSTRUCTION_KEYS)[number];

export interface ResolvedAgentInstructions {
  readonly orchestration: boolean;
  readonly pullRequestLinking: boolean;
  readonly issueLinking: boolean;
  readonly visuals: boolean;
}

/**
 * Built-in defaults for T3 Code's injected agent instructions.
 * Core orchestration stays enabled so T3 delegation and thread tools work out of the box;
 * opinionated workflow guidance (PR linking, issue linking, visuals) is opt-in.
 */
export const DEFAULT_AGENT_INSTRUCTIONS: ResolvedAgentInstructions = {
  orchestration: true,
  pullRequestLinking: false,
  issueLinking: false,
  visuals: false,
};

export function resolvedAgentInstructionsFromSettings(settings: {
  readonly agentOrchestrationInstructions: boolean | null;
  readonly agentPullRequestLinkingInstructions: boolean | null;
  readonly agentIssueLinkingInstructions: boolean | null;
  readonly agentVisualsInstructions: boolean | null;
}): ResolvedAgentInstructions {
  return {
    orchestration:
      settings.agentOrchestrationInstructions ?? DEFAULT_AGENT_INSTRUCTIONS.orchestration,
    pullRequestLinking:
      settings.agentPullRequestLinkingInstructions ?? DEFAULT_AGENT_INSTRUCTIONS.pullRequestLinking,
    issueLinking:
      settings.agentIssueLinkingInstructions ?? DEFAULT_AGENT_INSTRUCTIONS.issueLinking,
    visuals: settings.agentVisualsInstructions ?? DEFAULT_AGENT_INSTRUCTIONS.visuals,
  };
}

export function sameResolvedAgentInstructions(
  left: ResolvedAgentInstructions | undefined,
  right: ResolvedAgentInstructions | undefined,
): boolean {
  const a = left ?? DEFAULT_AGENT_INSTRUCTIONS;
  const b = right ?? DEFAULT_AGENT_INSTRUCTIONS;
  return (
    a.orchestration === b.orchestration &&
    a.pullRequestLinking === b.pullRequestLinking &&
    a.issueLinking === b.issueLinking &&
    a.visuals === b.visuals
  );
}
