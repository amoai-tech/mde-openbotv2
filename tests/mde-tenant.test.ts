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
  // One drawing budget for every result type, two render_ui calls, then text (render-budget.ts holds it
  // in code; the prompt says the same so the model plans for it). An unbounded retry left a customer
  // with nothing on development (22 Dec 2026), and rentals were the only kind that had a bound.
  expect(prompt).toContain(
    "For every result (rentals, restaurants, events, nightlife and trips)",
  );
  expect(prompt).toContain(
    "one shared retry budget of at most two render_ui calls total",
  );
  expect(prompt).toContain("validator and browser rejections");
  expect(prompt).toContain("even across continuation runs");
  expect(prompt).toContain("never call render_ui a third time");
  expect(prompt).toContain("Never draw a test, placeholder or empty surface");
  // A replacement the person asks for draws within the same budget, then offers a fresh search.
  expect(prompt).toContain("as one of the same two render_ui calls");
  expect(prompt).toContain("offer a fresh search");
  expect(prompt).toContain(
    "Correct a rejected part only if the shared retry budget allows",
  );
  // The two sentences that exempted every result but rentals from the bound are gone.
  expect(prompt).not.toContain("For other results, correct a rejected part");
  expect(prompt).not.toContain(
    "For each rental result, use one shared retry budget",
  );
  expect(prompt).not.toContain("call it again at once");
});
