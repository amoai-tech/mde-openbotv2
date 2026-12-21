/**
 * Every check main requires runs on every pull request (.github/required-checks.json).
 *
 * With the merge queue gone, a job or step that ran only in a merge group never runs at all, and a
 * required check that does not run on a pull request lets nothing merge, or is bypassed. 1.2.16's
 * release notes found five CI-only pull requests with no `## Changelog`: they had merged around the
 * queue, where `release note` was checked. So each required check is pinned here to a job that runs
 * on a pull request's opened, synchronize and reopened events, and nothing anywhere still waits on
 * a merge group.
 */
import { describe, expect, setDefaultTimeout, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

// It reads a directory tree, which grows with the repository (scripts/test-timeouts.ts).
setDefaultTimeout(15_000);

const ROOT = join(import.meta.dir, "..");
const WORKFLOWS = join(ROOT, ".github/workflows");

type Step = { if?: unknown };
type Job = { name?: string; if?: unknown; steps?: Step[] };
type Workflow = {
  on?: unknown;
  concurrency?: { group?: string; "cancel-in-progress"?: unknown };
  jobs: Record<string, Job>;
};
const workflow = (file: string) =>
  Bun.YAML.parse(readFileSync(join(WORKFLOWS, file), "utf8")) as Workflow;
const triggers = (wf: Workflow): Record<string, unknown> =>
  typeof wf.on === "string"
    ? { [wf.on]: null }
    : Array.isArray(wf.on)
      ? Object.fromEntries(wf.on.map((event) => [event, null]))
      : ((wf.on ?? {}) as Record<string, unknown>);
/** A pull_request trigger's activity types; GitHub's default when none are listed. */
const prTypes = (wf: Workflow): string[] | undefined => {
  const on = triggers(wf);
  if (!("pull_request" in on)) return undefined;
  const types = (on.pull_request as { types?: string[] } | null)?.types;
  return types ?? ["opened", "synchronize", "reopened"];
};

type Check = {
  context: string;
  workflow?: string;
  job?: string;
  posted?: string;
  stops?: boolean;
};
const ALL = (
  JSON.parse(
    readFileSync(join(ROOT, ".github/required-checks.json"), "utf8"),
  ) as { checks: Check[] }
).checks;
const POSTED = ALL.filter((check) => check.posted !== undefined);
const REQUIRED = ALL.filter(
  (check): check is Check & { workflow: string; job: string } =>
    check.posted === undefined,
);

describe("a required status posted from outside this repository", () => {
  /*
   * `server compatibility` is posted by the server's own CI, which this fork does not have: no
   * ruleset requires it and nothing here publishes it, so declaring it only fails the ruleset audit
   * (SAN-1867). CONTRIBUTING.md must say what the list says, either way. Upstream OpenBot, where the
   * status is posted, keeps the first form.
   */
  test("CONTRIBUTING.md says the server's check is required exactly when the list requires it", () => {
    const required = POSTED.some(
      (check) => check.context === "server compatibility",
    );
    const doc = readFileSync(join(ROOT, "CONTRIBUTING.md"), "utf8");
    expect(
      doc.includes("`server compatibility` is required on every pull request"),
    ).toBe(required);
    expect(
      doc.includes("`server compatibility` is not required in this fork"),
    ).toBe(!required);
  });

  test("this fork's required checks are the three its rulesets enforce, none posted from outside", () => {
    expect(ALL.map((check) => check.context).sort()).toEqual([
      "guards on main's tip",
      "release note",
      "verify",
    ]);
    expect(POSTED).toEqual([]);
  });

  test("each says who posts it, names no workflow or job here, and stops nothing", () => {
    for (const check of POSTED)
      expect({
        context: check.context,
        posted: (check.posted ?? "").length > 0,
        workflow: check.workflow,
        job: check.job,
        stops: check.stops,
      }).toEqual({
        context: check.context,
        posted: true,
        workflow: undefined,
        job: undefined,
        stops: false,
      });
  });
});

test("main's required-checks audit reads the configured repository ruleset", () => {
  const audit = workflow("ci.yml").jobs.budget?.steps?.find(
    (step) =>
      (step as { run?: string }).run === "bun scripts/required-checks.ts check",
  ) as { env?: { RULESET_ID?: string } } | undefined;
  expect(audit?.env?.RULESET_ID).toBe(`\${{ vars.RULESET_ID }}`);
});

describe("every required check runs on every pull request", () => {
  for (const check of REQUIRED)
    test(`"${check.context}" (${check.workflow}: ${check.job})`, () => {
      expect(check.workflow).toBeString();
      expect(check.job).toBeString();
      const wf = workflow(check.workflow);
      const job = wf.jobs[check.job];
      expect(job?.name).toBe(check.context);
      expect(prTypes(wf)).toEqual(
        expect.arrayContaining(["opened", "synchronize", "reopened"]),
      );
      expect(String(job?.if ?? "")).not.toContain("merge_group");
    });

  test("the release note runs again on a description edit, in a workflow and group of its own", () => {
    const rn = workflow("release-note.yml");
    expect(prTypes(rn)).toContain("edited");
    // An edit never starts, re-runs or cancels CI: CI does not listen for edits, and the release
    // note's group is not CI's.
    expect(prTypes(workflow("ci.yml"))).not.toContain("edited");
    expect(rn.concurrency?.group).toContain("release-note-");
    expect(rn.concurrency?.group).not.toBe(
      workflow("ci.yml").concurrency?.group,
    );
    // A CI-only pull request passes with `none`: the check has no exception by path, so the section
    // is needed on every one (scripts/release-note-check.test.ts pins `none`).
    expect(Object.keys(workflow("ci.yml").jobs)).not.toContain("release-note");
  });

  test("no workflow, job or step still triggers on or waits for a merge group", () => {
    const found: string[] = [];
    for (const file of readdirSync(WORKFLOWS).filter((f) =>
      /\.ya?ml$/.test(f),
    )) {
      const wf = workflow(file);
      if ("merge_group" in triggers(wf)) found.push(`${file}: on merge_group`);
      for (const [id, job] of Object.entries(wf.jobs ?? {})) {
        if (/merge_group/.test(String(job.if ?? "")))
          found.push(`${file}: ${id}`);
        for (const [i, step] of (job.steps ?? []).entries())
          if (/merge_group/.test(String(step.if ?? "")))
            found.push(`${file}: ${id} step ${i}`);
      }
    }
    expect(found).toEqual([]);
  });

  test("the checks the merge queue alone ran now run on pull requests", () => {
    const ci = workflow("ci.yml");
    // Built only in the queue before: the component images, and the server's own checks.
    expect(String(ci.jobs["component-list"]?.if)).toContain(
      "github.event_name != 'pull_request'",
    );
    expect(String(ci.jobs["component-list"]?.if)).toContain(
      "needs.changes.outputs.components == 'true'",
    );
    expect(String(ci.jobs.server?.if)).toContain(
      "github.event_name == 'pull_request'",
    );
    // The release freeze ran in the queue's verify; it now runs in a pull request's.
    const freeze = (ci.jobs.verify?.steps ?? []).find((step) =>
      String((step as { run?: string }).run ?? "").includes(
        "release-refs.ts freeze",
      ),
    );
    expect(String(freeze?.if)).toContain("github.event_name == 'pull_request'");
  });
});

test("main ruleset validation uses the repository's configured ruleset", () => {
  const ci = readFileSync(join(WORKFLOWS, "ci.yml"), "utf8");
  expect(ci).toContain(`RULESET_ID: \${{ vars.RULESET_ID }}`);
  expect(ci).not.toMatch(/RULESET_ID:\s*["']?\d+/);
});
