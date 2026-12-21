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
