import { describe, expect, test } from "bun:test";
import { Agent } from "@mastra/core/agent";
import { drawAttempts, RenderBudgetProcessor } from "./render-budget";

/**
 * The thread as OpenBot hands it back after each client tool: an assistant message with the call,
 * then a tool message with the result (the shape @ag-ui/mastra converts it to, as in index.test.ts).
 */
let n = 0;
const next = () => {
  n += 1;
  return n;
};
const call = (toolName: string, result: unknown) => {
  const toolCallId = `c${next()}`;
  return [
    {
      id: `a${toolCallId}`,
      role: "assistant",
      content: [{ type: "tool-call", toolCallId, toolName, args: {} }],
    },
    {
      id: `t${toolCallId}`,
      role: "tool",
      content: [{ type: "tool-result", toolCallId, toolName, result }],
    },
  ];
};
const refused = JSON.stringify({ status: "error", reason: "nothing rendered" });
const drawn = JSON.stringify({ status: "rendered", applied: 2, rejected: [] });
const ask = (text: string) => ({
  id: `u${next()}`,
  role: "user",
  content: text,
});

/** What the model is offered on the step after this thread. Real Agent, scripted model. */
async function offered(messages: unknown[]): Promise<string[]> {
  let seen: string[] = [];
  const usage = {
    inputTokens: { total: 1, noCache: 1, cacheRead: 0, cacheWrite: 0 },
    outputTokens: { total: 1, text: 1, reasoning: 0 },
  };
  const model = {
    specificationVersion: "v3",
    provider: "test",
    modelId: "scripted",
    supportedUrls: {},
    doGenerate: () => Promise.resolve({}),
    doStream: (options: { tools?: { name: string }[] }) => {
      seen = (options.tools ?? []).map((t) => t.name);
      return Promise.resolve({
        stream: new ReadableStream({
          start(c) {
            c.enqueue({ type: "stream-start", warnings: [] });
            c.enqueue({ type: "text-start", id: "t" });
            c.enqueue({ type: "text-delta", id: "t", delta: "ok" });
            c.enqueue({ type: "text-end", id: "t" });
            c.enqueue({
              type: "finish",
              finishReason: { unified: "stop", raw: "stop" },
              usage,
            });
            c.close();
          },
        }),
      });
    },
  };
  const agent = new Agent({
    id: "t",
    name: "t",
    instructions: "x",
    model: model as never,
    inputProcessors: [new RenderBudgetProcessor()],
  });
  const clientTools = Object.fromEntries(
    ["render_ui", "read_ui_guide", "searchRentals", "web_search"].map((id) => [
      id,
      { id, description: id, inputSchema: { type: "object", properties: {} } },
    ]),
  );
  const out = await agent.stream(messages as never, { clientTools } as never);
  for await (const chunk of out.fullStream) {
    if ((chunk as { type: string }).type === "error")
      throw (chunk as never as { payload: { error: Error } }).payload.error;
  }
  return seen;
}

// Four kinds of result, one policy: the data tool differs, the budget does not.
const KINDS = {
  rentals: "searchRentals",
  restaurants: "web_search",
  events: "web_search",
  itinerary: "web_search",
} as const;

describe("one drawing budget for every result", () => {
  for (const [kind, data] of Object.entries(KINDS)) {
    test(`${kind}: two refused draws take render_ui away, a third is never offered`, async () => {
      const thread = [ask(`Show me ${kind}`), ...call(data, "found")];
      expect(await offered(thread)).toContain("render_ui");
      const once = [
        ...thread,
        ...call("read_ui_guide", "guide"),
        ...call("render_ui", refused),
      ];
      expect(await offered(once)).toContain("render_ui");
      const twice = [...once, ...call("render_ui", refused)];
      const after = await offered(twice);
      expect(after).not.toContain("render_ui");
      // Everything else is still there: the answer is text, from the same tools.
      expect(after).toContain(data);
      // "Continue" is a person's message, and does not buy a third draw.
      expect(await offered([...twice, ask("Continue")])).not.toContain(
        "render_ui",
      );
    });
  }

  test("a surface that drew counts too, so a placeholder cannot reset the budget", async () => {
    const thread = [
      ask("restaurants"),
      ...call("web_search", "found"),
      ...call("render_ui", refused),
      ...call("render_ui", drawn),
    ];
    expect(await offered(thread)).not.toContain("render_ui");
  });

  test("a new search is a new result with a fresh budget", async () => {
    const spent = [
      ask("a"),
      ...call("searchRentals", "found"),
      ...call("render_ui", refused),
      ...call("render_ui", refused),
    ];
    expect(await offered(spent)).not.toContain("render_ui");
    const next = [...spent, ask("now events"), ...call("web_search", "found")];
    expect(await offered(next)).toContain("render_ui");
  });

  test("a harmless tool between draws does not buy a fresh budget", () => {
    const thread = [
      ask("restaurants"),
      ...call("web_search", "found"),
      ...call("render_ui", refused),
    ];
    // Reading a guide, the docs or a skill is not a new result; a search is.
    for (const name of [
      "read_ui_guide",
      "how_do_i",
      "search_openbot_docs",
      "load_skill",
    ]) {
      expect(
        drawAttempts([
          ...thread,
          ...call(name, "x"),
          ...call("render_ui", refused),
        ]),
      ).toBe(2);
    }
    expect(
      drawAttempts([
        ...thread,
        ...call("web_search", "more"),
        ...call("render_ui", refused),
      ]),
    ).toBe(1);
  });

  test("a call that has no result yet is not an attempt", () => {
    const [pending] = call("render_ui", "x"); // the assistant's call, its result not back
    expect(
      drawAttempts([ask("a"), ...call("web_search", "found"), pending]),
    ).toBe(0);
  });

  test("the same result sent twice is one attempt", () => {
    const once = call("render_ui", refused);
    expect(
      drawAttempts([
        ask("a"),
        ...call("web_search", "found"),
        ...once,
        ...once,
      ]),
    ).toBe(1);
  });

  test("parallel draws in one step each count, so the next step is out of draws", async () => {
    const [aOne, tOne] = call("render_ui", refused);
    const [aTwo, tTwo] = call("render_ui", refused);
    const thread = [
      ask("trip"),
      ...call("web_search", "found"),
      aOne,
      aTwo,
      tOne,
      tTwo,
    ];
    expect(drawAttempts(thread)).toBe(2);
    expect(await offered(thread)).not.toContain("render_ui");
  });

  test("drawAttempts counts across the shapes a stored thread can hold", () => {
    const stored = [
      {
        role: "assistant",
        content: {
          parts: [
            {
              type: "tool-invocation",
              toolInvocation: {
                state: "result",
                toolName: "render_ui",
                result: "x",
              },
            },
          ],
        },
      },
      {
        role: "assistant",
        content: {
          parts: [
            { type: "tool-render_ui", state: "output-available", output: "x" },
          ],
        },
      },
    ];
    expect(drawAttempts(stored)).toBe(2);
    expect(drawAttempts([])).toBe(0);
  });
});
