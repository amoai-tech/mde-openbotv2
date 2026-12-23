import { describe, expect, test } from "bun:test";
import { Agent } from "@mastra/core/agent";
import { createTool } from "@mastra/core/tools";
import { z } from "zod";
import { MAIN_FRONT_TOOLS } from "../../../shared/front-tools";
import {
  drawAttempts,
  RenderBudgetProcessor,
  startsNewResult,
} from "./render-budget";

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

/**
 * One step of a real Agent with a scripted model: what the model is offered, and, when it writes
 * `writes` render_ui calls at once, how many of those calls (and their argument chunks) reach the
 * stream OpenBot reads.
 */
async function drive(messages: unknown[], writes = 0) {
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
            if (writes === 0) {
              c.enqueue({ type: "text-start", id: "t" });
              c.enqueue({ type: "text-delta", id: "t", delta: "ok" });
              c.enqueue({ type: "text-end", id: "t" });
            }
            for (let i = 0; i < writes; i += 1) {
              const id = `w${i}`;
              c.enqueue({
                type: "tool-input-start",
                id,
                toolName: "render_ui",
              });
              c.enqueue({ type: "tool-input-delta", id, delta: "{}" });
              c.enqueue({ type: "tool-input-end", id });
              c.enqueue({
                type: "tool-call",
                toolCallId: id,
                toolName: "render_ui",
                input: "{}",
              });
            }
            c.enqueue({
              type: "finish",
              finishReason: {
                unified: writes === 0 ? "stop" : "tool-calls",
                raw: "x",
              },
              usage,
            });
            c.close();
          },
        }),
      });
    },
  };
  const budget = new RenderBudgetProcessor();
  const agent = new Agent({
    id: "t",
    name: "t",
    instructions: "x",
    model: model as never,
    inputProcessors: [budget],
    outputProcessors: [budget],
  });
  const clientTools = Object.fromEntries(
    ["render_ui", "read_ui_guide", "searchRentals", "web_search"].map((id) => [
      id,
      { id, description: id, inputSchema: { type: "object", properties: {} } },
    ]),
  );
  const out = await agent.stream(messages as never, { clientTools } as never);
  const sent = { calls: 0, argChunks: 0 };
  for await (const chunk of out.fullStream) {
    const c = chunk as { type: string; payload?: { toolName?: string } };
    if (c.type === "error") throw (c.payload as { error: Error }).error;
    if (c.type === "tool-call" && c.payload?.toolName === "render_ui")
      sent.calls += 1;
    if (c.type === "tool-call-delta") sent.argChunks += 1;
  }
  return { offered: seen, sent };
}

const offered = async (messages: unknown[]) => (await drive(messages)).offered;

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

  test("housekeeping tools between draws do not buy a fresh budget", () => {
    const thread = [
      ask("trip"),
      ...call("web_search", "found"),
      ...call("render_ui", refused),
    ];
    // The names the model is really offered: OpenBot's front tools, and its settings tools namespaced.
    for (const name of [
      "read_ui_guide",
      "update_plan",
      "openbot_current_time",
      "read_result_part",
      "search_tools",
      "call_found_tool",
      "ask_person",
      "openbot_load_skill",
      "mcp__openbot-settings__how_do_i",
      "mcp__openbot-settings__search_openbot_docs",
    ]) {
      expect(
        drawAttempts([
          ...thread,
          ...call(name, "x"),
          ...call("render_ui", refused),
        ]),
      ).toBe(2);
    }
    // These bring back something new to show, so the next draw gets a fresh two.
    for (const name of ["web_search", "run_subagent", "searchRentals"]) {
      expect(
        drawAttempts([
          ...thread,
          ...call(name, "more"),
          ...call("render_ui", refused),
        ]),
      ).toBe(1);
    }
  });

  test("a refused call_found_tool after two draws keeps render_ui withdrawn", async () => {
    const spent = [
      ask("trip"),
      ...call("web_search", "found"),
      ...call("render_ui", refused),
      ...call("render_ui", refused),
      ...call("call_found_tool", "No such tool"),
    ];
    expect(await offered(spent)).not.toContain("render_ui");
  });

  test("every tool OpenBot sends up front is decided, so a new one cannot slip past the budget", () => {
    // Anything in OpenBot's front-tool list is housekeeping unless it brings back data; this fails
    // when OpenBot adds one, so the list in render-budget.ts is decided on, not forgotten.
    const bringsData = new Set(["run_subagent"]);
    for (const name of MAIN_FRONT_TOOLS) {
      expect({ name, newResult: startsNewResult(name) }).toEqual({
        name,
        newResult: bringsData.has(name),
      });
    }
  });

  test("a pending dynamic tool part is not a result", () => {
    const thread = [
      ask("a"),
      ...call("web_search", "found"),
      {
        role: "assistant",
        content: {
          parts: [
            {
              type: "dynamic-tool",
              toolName: "render_ui",
              toolCallId: "p1",
              state: "input-available",
            },
          ],
        },
      },
      {
        role: "assistant",
        content: {
          parts: [
            {
              type: "dynamic-tool",
              toolName: "web_search",
              toolCallId: "p2",
              state: "input-streaming",
            },
          ],
        },
      },
    ];
    expect(drawAttempts(thread)).toBe(0);
    const done = {
      role: "assistant",
      content: {
        parts: [
          {
            type: "dynamic-tool",
            toolName: "render_ui",
            toolCallId: "p3",
            state: "output-available",
          },
        ],
      },
    };
    expect(drawAttempts([...thread.slice(0, 3), done])).toBe(1);
  });

  test("calls written together in one step are cut to what the budget has left", async () => {
    const base = [ask("trip"), ...call("web_search", "found")];
    const one = [...base, ...call("render_ui", refused)];
    const two = [...one, ...call("render_ui", refused)];
    // Nothing drawn yet: two of three reach OpenBot. After one draw: one of three. After two: none.
    expect((await drive(base, 3)).sent.calls).toBe(2);
    expect((await drive(one, 3)).sent.calls).toBe(1);
    expect((await drive(two, 3)).sent.calls).toBe(0);
    // A dropped call takes its argument chunks with it, so OpenBot never starts it.
    expect((await drive(two, 3)).sent.argChunks).toBe(0);
    expect((await drive(one, 3)).sent.argChunks).toBe(1);
  });

  test("a run that searches again between draws gets a fresh two for the new result", async () => {
    // One real run, four model steps; render_ui and web_search run here as server tools so the
    // results land in the thread inside the run. Step 1 writes two draws, step 2 searches, step 3
    // writes two more. All four draws must reach the stream, and a fifth would not.
    const script: string[][] = [
      ["web_search"],
      ["render_ui", "render_ui"],
      ["web_search"],
      ["render_ui", "render_ui", "render_ui"],
    ];
    const queue = [...script];
    let step = 0;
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
      doStream: () => {
        const calls = queue.shift() ?? [];
        step += 1;
        return Promise.resolve({
          stream: new ReadableStream({
            start(c) {
              c.enqueue({ type: "stream-start", warnings: [] });
              if (calls.length === 0) {
                c.enqueue({ type: "text-start", id: "t" });
                c.enqueue({ type: "text-delta", id: "t", delta: "done" });
                c.enqueue({ type: "text-end", id: "t" });
              }
              calls.forEach((toolName, i) => {
                const id = `s${step}c${i}`;
                c.enqueue({ type: "tool-input-start", id, toolName });
                c.enqueue({ type: "tool-input-delta", id, delta: "{}" });
                c.enqueue({ type: "tool-input-end", id });
                c.enqueue({
                  type: "tool-call",
                  toolCallId: id,
                  toolName,
                  input: "{}",
                });
              });
              c.enqueue({
                type: "finish",
                finishReason: {
                  unified: calls.length === 0 ? "stop" : "tool-calls",
                  raw: "x",
                },
                usage,
              });
              c.close();
            },
          }),
        });
      },
    };
    const tool = (id: string) =>
      createTool({
        id,
        description: id,
        inputSchema: z.object({}),
        execute: () => Promise.resolve({ ok: true }),
      });
    const budget = new RenderBudgetProcessor();
    const agent = new Agent({
      id: "t",
      name: "t",
      instructions: "x",
      model: model as never,
      tools: { render_ui: tool("render_ui"), web_search: tool("web_search") },
      inputProcessors: [budget],
      outputProcessors: [budget],
    });
    const out = await agent.stream("show me", { maxSteps: 6 } as never);
    let draws = 0;
    for await (const chunk of out.fullStream) {
      const c = chunk as { type: string; payload?: { toolName?: string } };
      if (c.type === "tool-call" && c.payload?.toolName === "render_ui")
        draws += 1;
    }
    expect(draws).toBe(4);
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
