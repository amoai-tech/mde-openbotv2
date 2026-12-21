import { expect, setDefaultTimeout, test } from "bun:test";
import { spawnSync } from "node:child_process";
import { join } from "node:path";

setDefaultTimeout(15_000);

const hook = join(import.meta.dir, "../.claude/hooks/trim-test-output.sh");
const run = (input: string) =>
  spawnSync("bash", [hook], { input, encoding: "utf8" });

test("Claude hook preserves normal and compound commands", () => {
  for (const command of [
    "ls",
    "git commit -m 'bun test'",
    "cd app && bun test",
    "bun test `id`",
    "bun test\nls",
  ]) {
    const result = run(JSON.stringify({ tool_input: { command } }));
    expect(result.status).toBe(0);
    expect(result.stdout).toBe("");
  }
});

test("Claude hook preserves other tool arguments and rejects invalid JSON", () => {
  const result = run(
    JSON.stringify({
      tool_input: {
        command: "bun test # comment",
        timeout: 123,
        description: "tests",
      },
    }),
  );
  expect(result.status).toBe(0);
  const updated = JSON.parse(result.stdout).hookSpecificOutput.updatedInput;
  expect(updated.timeout).toBe(123);
  expect(updated.description).toBe("tests");
  expect(updated.command).toContain("tail -n 100");
  expect(run("invalid JSON").status).toBe(2);
  expect(run("{}").status).toBe(2);
});
