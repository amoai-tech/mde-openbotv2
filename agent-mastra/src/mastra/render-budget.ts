/**
 * One drawing budget for every result an MDE Bot shows: two `render_ui` calls, then text.
 *
 * WHY IN CODE (23 Dec 2026). PR #39 told the model, in its prompt, to stop after two refused draws,
 * and only for rentals. Live on development a restaurant search and a three-day itinerary kept
 * drawing until OpenBot stopped the run at its step limit (10 and 12 steps), leaving a "Test" card
 * and an empty box in the chat. A prompt is a request; this takes the tool away.
 *
 * HOW IT COUNTS. OpenBot runs `render_ui` itself, so every call comes back to this Bot as a tool
 * result in the thread of the next run, whatever it said (a refusal, a partly drawn surface, a draw
 * the browser later refuses). A run starts from the whole thread, so counting the results in it
 * holds across continuation runs without any state in this process (a second replica counts the
 * same). The count is of calls, not of refusals: a "Test" surface the model drew successfully
 * counts too.
 *
 * TWO GATES. At the start of a step the tool is withdrawn once the thread holds two draws
 * (`processInputStep`). Inside a step the model may still write several calls at once, so the
 * stream is held to what is left of the two (`processOutputStream`): a call past it is never sent
 * to OpenBot, which runs the tool, and its argument chunks go with it. What is admitted comes back
 * as a result, and the next step has none left.
 *
 * WHAT STARTS A NEW RESULT. Any other tool's result: a new search or lookup is a new thing to show,
 * so its draw gets a fresh two. Reading the UI guide does not. A person's message does not either,
 * so "Continue" cannot buy a third attempt. `shortcut:` a follow-up that needs no tool is answered
 * in text once the budget is spent; the person can ask again and the next search draws normally.
 */
import type {
  ProcessInputStepArgs,
  ProcessOutputStreamArgs,
  Processor,
} from "@mastra/core/processors";

export const RENDER_ATTEMPTS = 2;
const DRAW = "render_ui";
/**
 * Tools whose result is not a new thing to show: drawing, reading instructions, the plan, the time,
 * a skill, the search that only finds a tool, a question to the person. They never start a new
 * result, so a model cannot buy fresh draws by calling one between two. This is OpenBot's own front-tool
 * list (shared/front-tools.ts) without `run_subagent`, which returns another Bot's work. A test holds this to that list;
 * it is written out here because this service's image carries only the shared files it names.
 */
const HOUSEKEEPING = new Set([
  "render_ui",
  // A refused call is answered under this name; a successful one is stored under the tool it names.
  "call_found_tool",
  "read_ui_guide",
  "read_guide",
  "read_result_part",
  "update_plan",
  "search_tools",
  "ask_person",
  "artifact_create",
  "openbot_current_time",
  "openbot_load_skill",
]);

/** The name as the model is offered it: OpenBot's settings tools arrive as `mcp__openbot-settings__<name>`. */
export function startsNewResult(name: string): boolean {
  return !(
    HOUSEKEEPING.has(name) ||
    name.startsWith("openbot_") ||
    name.startsWith("mcp__openbot-settings__")
  );
}
/^(render_ui|read_[a-z_]*|how_do_i|search_openbot_docs|[a-z_]*skill[a-z_]*)$/i;

export const OUT_OF_DRAWS =
  "render_ui is not available for this result: it has already been tried twice. Answer now in text, from the results you already have: the facts and their source links, in a short list, not a Markdown table. Do not mention this note.";

/** The tool results of a thread, oldest first, whichever shape the message part has. */
function toolResults(messages: readonly unknown[]): string[] {
  const names: string[] = [];
  const seen = new Set<string>();
  /** A result seen twice (a thread stored and sent again) is one result. */
  const add = (name: string, id: unknown) => {
    if (typeof id === "string") {
      if (seen.has(id)) return;
      seen.add(id);
    }
    names.push(name);
  };
  for (const message of messages) {
    const content = (message as { content?: unknown }).content;
    const parts = Array.isArray(content)
      ? content
      : ((content as { parts?: unknown[] } | undefined)?.parts ?? []);
    // Message parts come from stored JSON, so any one of them may be null.
    for (const part of parts as (Record<string, unknown> | null)[]) {
      if (part?.type === "tool-result" && typeof part.toolName === "string")
        add(part.toolName, part.toolCallId);
      else if (part?.type === "tool-invocation") {
        const call = part.toolInvocation as
          | { state?: string; toolName?: string; toolCallId?: string }
          | undefined;
        if (call?.state === "result" && call.toolName)
          add(call.toolName, call.toolCallId);
      } else if (
        typeof part?.type === "string" &&
        part.type.startsWith("tool-") &&
        part.type !== "tool-call" &&
        (part.state === "output-available" || part.state === "output-error")
      )
        add(part.type.slice("tool-".length), part.toolCallId);
      else if (
        part?.type === "dynamic-tool" &&
        typeof part.toolName === "string" &&
        (part.state === "output-available" || part.state === "output-error")
      )
        add(part.toolName, part.toolCallId);
    }
  }
  return names;
}

/** How many times the result now in view has been drawn, or tried. */
export function drawAttempts(messages: readonly unknown[]): number {
  let attempts = 0;
  for (const name of toolResults(messages)) {
    if (name === DRAW) attempts += 1;
    else if (startsNewResult(name)) attempts = 0;
  }
  return attempts;
}

export class RenderBudgetProcessor implements Processor<"render-budget"> {
  readonly id = "render-budget" as const;
  readonly name = "MDE render budget";

  processInputStep(args: ProcessInputStepArgs) {
    // A new step starts from the thread, which already holds every draw before it.
    args.state.admitted = new Set<string>();
    args.state.dropped = new Set<string>();
    if (drawAttempts(args.messages) < RENDER_ATTEMPTS) return undefined;
    const tools = Object.fromEntries(
      Object.entries(args.tools ?? {}).filter(([name]) => name !== DRAW),
    );
    return {
      ...(args.tools ? { tools } : {}),
      ...(args.activeTools
        ? { activeTools: args.activeTools.filter((n) => n !== DRAW) }
        : {}),
      systemMessages: [
        ...args.systemMessages,
        { role: "system" as const, content: OUT_OF_DRAWS },
      ],
    };
  }

  /** Holds a step's draws to what the budget has left, whatever the model wrote. */
  processOutputStream({ part, state, messageList }: ProcessOutputStreamArgs) {
    state.admitted ??= new Set<string>();
    state.dropped ??= new Set<string>();
    const admitted = state.admitted as Set<string>;
    const dropped = state.dropped as Set<string>;
    const payload = ("payload" in part ? part.payload : undefined) as
      | { toolCallId?: string; toolName?: string }
      | undefined;
    if (!payload?.toolCallId) return Promise.resolve(part);
    const { toolCallId: id, toolName } = payload;
    if (dropped.has(id)) return Promise.resolve(null);
    const opens =
      part.type === "tool-call-input-streaming-start" ||
      part.type === "tool-call";
    if (opens && toolName === DRAW && !admitted.has(id)) {
      const prior = drawAttempts(messageList?.get.all.db() ?? []);
      if (prior + admitted.size >= RENDER_ATTEMPTS) {
        dropped.add(id);
        return Promise.resolve(null);
      }
      admitted.add(id);
    }
    return Promise.resolve(part);
  }
}
