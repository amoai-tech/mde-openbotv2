import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";

const root = join(import.meta.dir, "../config/mde");
const load = (name: string) =>
  parse(readFileSync(join(root, `${name}.yaml`), "utf8"));
test("MDE tenant has one Ask MDE with ten unique configured skills", () => {
  expect(load("brand").tenant).toEqual({ id: "mde", product_name: "MDE AI" });
  const { agents } = load("agents");
  expect(agents).toHaveLength(1);
  expect(agents[0].id).toBe("ask-mde");
  expect(agents[0].name).toBe("Ask MDE");
  const slugs = load("skills").skills.map(
    (skill: { slug: string }) => skill.slug,
  );
  expect(new Set(slugs).size).toBe(10);
  expect(agents[0].skills).toEqual(slugs);
  expect(load("model").model.provider).toBe("openai");
  expect(load("channels").channels).toEqual([]);
  expect(load("knowledge").sources).toEqual([]);
});

test("Ask MDE is told to pass the rental tools' renderUi to render_ui unchanged", () => {
  // The model's own cards were refused live (unknown EntityCard prop, inline child objects, operations
  // written as a string). The tools now return the exact render_ui arguments
  // (agent-mastra/src/mastra/rental-cards.ts, held to OpenBot's validator in mde-rental-cards.test.ts).
  const prompt: string = load("agents").agents[0].system_prompt;
  expect(prompt).toContain("renderUi field exactly as it is");
  expect(prompt).toContain("render_ui alone in its own step");
  // When a draw is refused or unavailable, the answer is still the grounded facts in text.
  expect(prompt).toContain(
    "If render_ui is unavailable or rejected, give a concise source-backed text answer",
  );
  // A refused draw is retried once, then answered in text: an unbounded retry left a customer with
  // nothing on the live deployment (22 Dec 2026).
  expect(prompt).toContain(
    "call it one more time, alone, passing the search or details result's renderUi field unchanged",
  );
  expect(prompt).toContain("never call render_ui a third time");
  expect(prompt).toContain("one shared retry budget");
  expect(prompt).toContain("validator and browser rejections");
  expect(prompt).toContain(
    "For rental results, correct a rejected part only if the shared retry budget allows",
  );
  expect(prompt).toContain(
    "For other results, correct a rejected part using updateComponents",
  );
  expect(prompt).not.toContain(
    "If the next run reports a rejected part, correct it only if the shared retry budget allows",
  );
  expect(prompt).toContain(
    "If the budget is exhausted, stop and never call render_ui a third time for one result; answer in text with each listing's title, area, price, bedrooms and source link when available, not a Markdown table.",
  );
  expect(prompt).not.toContain("call it again at once");
});
