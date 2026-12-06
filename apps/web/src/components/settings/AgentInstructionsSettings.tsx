import {
  DEFAULT_AGENT_INSTRUCTIONS,
  type AgentInstructionKey,
} from "@t3tools/contracts";
import { resolveProjectSettings } from "@t3tools/shared/projectSettings";
import { msg, useGT, useMessages, type Msg } from "gt-react";

import { ScopedSwitch } from "./ScopedSwitch";
import { useSettingsScope } from "./SettingsScopeContext";
import { SettingResetButton, SettingsRow, SettingsSection } from "./settingsLayout";
import { useSearchableSetting } from "./settingsSearch";
import {
  useScopedSettings,
  useScopedSettingsMixed,
  useUpdateScopedSettings,
} from "./useScopedSettings";

type AgentInstructionSettingKey =
  | "agentOrchestrationInstructions"
  | "agentPullRequestLinkingInstructions"
  | "agentIssueLinkingInstructions"
  | "agentVisualsInstructions";

interface AgentInstructionRowConfig {
  readonly searchId:
    | "agent-orchestration-instructions"
    | "agent-pr-linking-instructions"
    | "agent-issue-linking-instructions"
    | "agent-visuals-instructions";
  readonly settingKey: AgentInstructionSettingKey;
  readonly instructionKey: AgentInstructionKey;
  readonly ariaLabel: string | Msg;
  readonly environmentDescription: string | Msg;
  readonly projectDescription: string | Msg;
  readonly resetAriaLabel: string | Msg;
}

const AGENT_INSTRUCTION_ROWS: ReadonlyArray<AgentInstructionRowConfig> = [
  {
    searchId: "agent-orchestration-instructions",
    settingKey: "agentOrchestrationInstructions",
    instructionKey: "orchestration",
    ariaLabel: msg("T3 orchestration instructions"),
    environmentDescription: msg(
      "Include T3's delegation, thread management, linked environment, and MCP guidance. Turn off for harnesses or projects that manage their own orchestration. Projects and t3.json can override it.",
    ),
    projectDescription: msg(
      "Include T3's delegation, thread management, linked environment, and MCP guidance for this project.",
    ),
    resetAriaLabel: msg("Reset orchestration instructions to inherit"),
  },
  {
    searchId: "agent-pr-linking-instructions",
    settingKey: "agentPullRequestLinkingInstructions",
    instructionKey: "pullRequestLinking",
    ariaLabel: msg("Pull request linking instructions"),
    environmentDescription: msg(
      "Opt-in: instruct agents to link and watch PRs and prefer T3 PR tools over forge CLIs. Tools stay available when requested directly. Projects and t3.json can override it.",
    ),
    projectDescription: msg(
      "Opt-in: instruct agents in this project to link and watch PRs and prefer T3 PR tools over forge CLIs.",
    ),
    resetAriaLabel: msg("Reset pull request linking instructions to inherit"),
  },
  {
    searchId: "agent-issue-linking-instructions",
    settingKey: "agentIssueLinkingInstructions",
    instructionKey: "issueLinking",
    ariaLabel: msg("Issue linking instructions"),
    environmentDescription: msg(
      "Opt-in: instruct agents to call link_issue for issues they take on or file. Tools stay available when requested directly. Projects and t3.json can override it.",
    ),
    projectDescription: msg(
      "Opt-in: instruct agents in this project to call link_issue for issues they take on or file.",
    ),
    resetAriaLabel: msg("Reset issue linking instructions to inherit"),
  },
  {
    searchId: "agent-visuals-instructions",
    settingKey: "agentVisualsInstructions",
    instructionKey: "visuals",
    ariaLabel: msg("Visuals and preview instructions"),
    environmentDescription: msg(
      "Opt-in: instruct agents to render charts and visuals through html_preview/html_render and follow T3 preview rules. Projects and t3.json can override it.",
    ),
    projectDescription: msg(
      "Opt-in: instruct agents in this project to follow T3's html_preview/html_render and browser preview workflow rules.",
    ),
    resetAriaLabel: msg("Reset visuals instructions to inherit"),
  },
];

function AgentInstructionToggleRow({ config }: { readonly config: AgentInstructionRowConfig }) {
  const searchableSetting = useSearchableSetting();
  const m = useMessages();
  const { scope, target } = useSettingsScope();
  const settings = useScopedSettings();
  const updateSettings = useUpdateScopedSettings();
  const mixed = useScopedSettingsMixed([config.settingKey]);
  const isProjectScope = scope.kind === "project" || scope.kind === "checkout";
  const effective = target
    ? resolveProjectSettings(target.settings, null, null, null).settings
    : null;
  const checked =
    effective !== null
      ? effective[config.settingKey]
      : (settings[config.settingKey] ?? DEFAULT_AGENT_INSTRUCTIONS[config.instructionKey]);

  return (
    <SettingsRow
      serverScoped
      settingKeys={[config.settingKey]}
      mixed={mixed}
      {...searchableSetting(config.searchId)}
      description={m(
        isProjectScope ? config.projectDescription : config.environmentDescription,
      )}
      resetAction={
        !isProjectScope && settings[config.settingKey] !== null ? (
          <SettingResetButton
            ariaLabel={m(config.resetAriaLabel)}
            onClick={() => updateSettings({ [config.settingKey]: null })}
          />
        ) : null
      }
      control={
        <ScopedSwitch
          settingKeys={[config.settingKey]}
          aria-label={m(config.ariaLabel)}
          checked={checked}
          onCheckedChange={(enabled) => updateSettings({ [config.settingKey]: Boolean(enabled) })}
        />
      }
    />
  );
}

export function AgentInstructionsSettings() {
  const gt = useGT();
  return (
    <SettingsSection id="agent-instructions" title={gt`Agent instructions`}>
      {AGENT_INSTRUCTION_ROWS.map((config) => (
        <AgentInstructionToggleRow key={config.settingKey} config={config} />
      ))}
    </SettingsSection>
  );
}
