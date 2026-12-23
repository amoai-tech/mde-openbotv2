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
 * WHAT STARTS A NEW RESULT. Any other tool's result: a new search or lookup is a new thing to show,
 * so its draw gets a fresh two. Reading the UI guide does not. A person's message does not either,
 * so "Continue" cannot buy a third attempt. `shortcut:` a follow-up that needs no tool is answered
 * in text once the budget is spent; the person can ask again and the next search draws normally.
 */
import type { ProcessInputStepArgs, Processor } from "@mastra/core/processors";

export const RENDER_ATTEMPTS = 2;
const DRAW = "render_ui";
/**
 * Calls that belong to drawing a result, or that read instructions rather than find a result: they
 * never start a new one, so a model cannot buy fresh draws by calling a harmless tool in between.
 */
const NOT_A_NEW_RESULT =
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
        typeof part.toolName === "string"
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
    else if (!NOT_A_NEW_RESULT.test(name)) attempts = 0;
  }
  return attempts;
}

export class RenderBudgetProcessor implements Processor<"render-budget"> {
  readonly id = "render-budget" as const;
  readonly name = "MDE render budget";

  processInputStep(args: ProcessInputStepArgs) {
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
}
