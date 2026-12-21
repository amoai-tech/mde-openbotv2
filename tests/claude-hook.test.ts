import { expect, setDefaultTimeout, test } from "bun:test";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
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

test.skipIf(!Bun.which("jq"))(
  "Claude hook preserves other tool arguments and rejects invalid JSON",
  () => {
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
    const dir = mkdtempSync(join(tmpdir(), "claude-hook-"));
    try {
      writeFileSync(
        join(dir, "bun"),
        '#!/bin/bash\nfor ((i=1;i<=300;i++)); do echo "$i"; done\nexit "$RUNNER_STATUS"\n',
        { mode: 0o700 },
      );
      for (const status of [0, 7]) {
        const executed = spawnSync("bash", ["-c", updated.command], {
          encoding: "utf8",
          env: {
            ...process.env,
            PATH: `${dir}:${process.env.PATH}`,
            RUNNER_STATUS: String(status),
          },
        });
        expect(executed.status).toBe(status);
        expect(executed.stdout.trim().split("\n")).toEqual(
          Array.from({ length: status ? 300 : 100 }, (_, i) =>
            String(i + (status ? 1 : 201)),
          ),
        );
      }
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
    expect(run("invalid JSON").status).toBe(2);
    expect(run("{}").status).toBe(2);
  },
);

test("missing jq leaves Bash unchanged", () => {
  const dir = mkdtempSync(join(tmpdir(), "claude-no-jq-"));
  try {
    const result = spawnSync(Bun.which("bash")!, [hook], {
      input: '{"tool_input":{"command":"bun test"}}',
      encoding: "utf8",
      env: { ...process.env, PATH: dir },
    });
    expect(result.status).toBe(0);
    expect(result.stdout).toBe("");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("jq output generation failure blocks the hook", () => {
  const dir = mkdtempSync(join(tmpdir(), "claude-broken-jq-"));
  try {
    writeFileSync(
      join(dir, "jq"),
      '#!/bin/bash\nif [[ "$1" == "-er" ]]; then echo "bun test"; else exit 1; fi\n',
      { mode: 0o700 },
    );
    const result = spawnSync("bash", [hook], {
      input: '{"tool_input":{"command":"bun test"}}',
      encoding: "utf8",
      env: { ...process.env, PATH: `${dir}:${process.env.PATH}` },
    });
    expect(result.status).toBe(2);
    expect(result.stdout).toBe("");
    expect(result.stderr).toContain("Cannot generate Bash hook output");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
