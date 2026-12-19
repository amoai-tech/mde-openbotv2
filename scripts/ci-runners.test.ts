import { describe, expect, setDefaultTimeout, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

// It reads a directory tree, which grows with the repository (scripts/test-timeouts.ts).
setDefaultTimeout(15_000);

// This repository is public, so GitHub's standard hosted runners are free and not capped by an
// organization pool. Every job takes one by its plain label: `ubuntu-latest`, with `ubuntu-24.04-arm`
// for the Arm image build, `windows-2025` and `macos-15`/`macos-26` for the Desktop builds. No paid
// larger runner is approved (.github/runner-sizes.json says what a bigger one needs).

const ROOT = join(import.meta.dir, "..");
type Job = {
  "runs-on"?: string;
  if?: string;
  needs?: string[];
  strategy?: { matrix?: Record<string, unknown> };
};
const jobs = (file: string) =>
  (
    Bun.YAML.parse(
      readFileSync(join(ROOT, ".github/workflows", file), "utf8"),
    ) as { jobs: Record<string, Job> }
  ).jobs;

const STANDARD: Record<string, string[]> = {
  "ci.yml": [
    "changes",
    "static",
    "api",
    "mobile",
    "langgraph-ts",
    "python-harness",
    "python-harness-compose",
    "test-total",
    "verify",
    "budget",
    "component-list",
    "component-dockerfiles",
    "server",
    "build",
    "app-browser",
    "app-browser-soak",
    "app-browser-webkit",
    "app-browser-desktop",
    "test",
    "changed-tests",
  ],
  "desktop.yml": ["changes", "core", "live", "app-failed"],
  "release-note.yml": ["release-note"],
  "release-freeze-check.yml": ["check"],
  "release-freeze.yml": ["freeze"],
  "ci-sweep.yml": ["sweep"],
};

describe("every job takes a GitHub-hosted standard runner, by its label", () => {
  for (const [file, ids] of Object.entries(STANDARD))
    for (const id of ids)
      test(`${file}: ${id} runs on ubuntu-latest`, () => {
        expect(jobs(file)[id]?.["runs-on"]).toBe("ubuntu-latest");
      });

  test("no workflow names a Depot or organization runner pool", () => {
    for (const file of readdirSync(join(ROOT, ".github/workflows"))) {
      const text = readFileSync(join(ROOT, ".github/workflows", file), "utf8");
      expect({
        file,
        text: /depot-|'openbot-(ubuntu|windows)-16core'/.test(text),
      }).toEqual({
        file,
        text: false,
      });
    }
  });

  test("ci.yml: verify still runs on a cancelled run and waits on every other job", () => {
    const all = jobs("ci.yml");
    expect(all.verify.if).toBe("always()");
    expect([...(all.verify.needs ?? [])].sort()).toEqual(
      Object.keys(all)
        .filter((id) => id !== "verify")
        .sort(),
    );
  });

  test("ci.yml: startup runs on macOS and Windows on every run, on GitHub's own hosted images", () => {
    const startup = jobs("ci.yml").startup;
    expect(startup.strategy?.matrix?.os).toEqual([
      "macos-latest",
      "windows-latest",
    ]);
    expect(startup.strategy?.matrix?.exclude).toBeUndefined();
    expect(startup["runs-on"]).toBe(`\${{ matrix.os }}`);
  });
});
