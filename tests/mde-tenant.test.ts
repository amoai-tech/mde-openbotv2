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

test("Ask MDE's prompt carries a rental card example that is itself a valid render_ui call", () => {
  // Without it, NVIDIA Super VL drew 6 of 20 varied rental requests and wrote `operations` as a
  // broken JSON string the rest (CopilotKit's middleware answers "operations must be a JSON array");
  // with it, 9 of 20 (21 Dec 2026, real model through Mastra, scored by the middleware itself).
  const prompt: string = load("agents").agents[0].system_prompt;
  const start =
    prompt.indexOf("One rental looks like this ") +
    "One rental looks like this ".length;
  const end = prompt.indexOf(" and for several rentals");
  expect(start).toBeGreaterThan(0);
  expect(end).toBeGreaterThan(start);
  const call = JSON.parse(prompt.slice(start, end));
  expect(call.target).toBe("chat");
  expect(Array.isArray(call.operations)).toBe(true);
  const [create, update] = call.operations;
  expect(create.version).toBe("1.0");
  expect(create.createSurface.components[0]).toMatchObject({ id: "root" });
  expect(update.version).toBe("1.0");
  expect(update.updateComponents.components[0].component).toBe("EntityCard");
  expect(update.updateComponents.surfaceId).toBe(
    create.createSurface.surfaceId,
  );
});
