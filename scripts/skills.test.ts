/**
 * The developer skills (coding-agent instructions, not Ask MDE customer skills) stay loadable:
 * Claude Code reads the canonical folder, Codex reads one link per skill, and no skill points at a
 * file, heading or skill that is not there. The rules are the Agent Skills specification
 * (https://agentskills.io/specification). Nothing here runs a model.
 */
import { describe, expect, setDefaultTimeout, test } from "bun:test";
import {
  existsSync,
  lstatSync,
  readdirSync,
  readFileSync,
  realpathSync,
} from "node:fs";
import { dirname, join, normalize } from "node:path";

setDefaultTimeout(15_000);

const root = join(import.meta.dir, "..");
const canonical = join(root, ".claude", "skills");
const codex = join(root, ".agents", "skills");

const skills = readdirSync(canonical, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort();

// Fields the specification defines, plus the one Claude Code field a skill here uses.
const frontmatterKeys = new Set([
  "name",
  "description",
  "license",
  "compatibility",
  "metadata",
  "allowed-tools",
  "disable-model-invocation",
]);

const specLimits = { name: 64, description: 1024, skillLines: 500 };

function markdownFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return markdownFiles(path);
    return entry.name.endsWith(".md") ? [path] : [];
  });
}

function skillText(skill: string): string {
  return readFileSync(join(canonical, skill, "SKILL.md"), "utf8");
}

function frontmatter(skill: string): Record<string, unknown> {
  const head = /^---\n([\s\S]*?)\n---\n/.exec(skillText(skill))?.[1] ?? "";
  return (Bun.YAML.parse(head) ?? {}) as Record<string, unknown>;
}

// GitHub's heading anchors: lower case, punctuation dropped, spaces become hyphens.
function anchors(file: string): Set<string> {
  const text = readFileSync(file, "utf8").replace(/```[\s\S]*?```/g, "");
  return new Set(
    [...text.matchAll(/^#{1,6}\s+(.+?)\s*#*$/gm)].map((match) =>
      (match[1] ?? "")
        .toLowerCase()
        .replace(/[^\p{L}\p{N}\s-]/gu, "")
        .trim()
        .replace(/\s/g, "-"),
    ),
  );
}

describe("developer skills", () => {
  test("every SKILL.md follows the Agent Skills specification", () => {
    expect(skills.length).toBeGreaterThan(0);
    const problems: string[] = [];
    for (const skill of skills) {
      const fields = frontmatter(skill);
      const { name, description } = fields;
      if (name !== skill)
        problems.push(`${skill}: name is not the folder name`);
      if (
        typeof name !== "string" ||
        name.length > specLimits.name ||
        !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name)
      )
        problems.push(
          `${skill}: name must be lower-case words joined by single hyphens, 64 at most`,
        );
      if (
        typeof description !== "string" ||
        description.trim() === "" ||
        description.length > specLimits.description
      )
        problems.push(`${skill}: description must be 1 to 1024 characters`);
      for (const key of Object.keys(fields))
        if (!frontmatterKeys.has(key))
          problems.push(`${skill}: unknown frontmatter field ${key}`);
      if (skillText(skill).split("\n").length > specLimits.skillLines)
        problems.push(
          `${skill}: SKILL.md is over 500 lines; move detail to references/`,
        );
    }
    expect(problems).toEqual([]);
  });

  test("Codex finds exactly the same skills through links, never copies", () => {
    const linked = readdirSync(codex).sort();
    expect(linked).toEqual(skills);
    for (const skill of linked) {
      expect({
        skill,
        link: lstatSync(join(codex, skill)).isSymbolicLink(),
      }).toEqual({ skill, link: true });
      expect(realpathSync(join(codex, skill))).toBe(
        realpathSync(join(canonical, skill)),
      );
    }
  });

  test("the index routes to every skill, because Codex lists skills by name only", () => {
    const index = readFileSync(join(canonical, "INDEX.md"), "utf8");
    const missing = skills.filter(
      (skill) => !index.includes(`(${skill}/SKILL.md)`),
    );
    expect(missing).toEqual([]);
  });

  test("every relative link and heading anchor in the skills' Markdown is there", () => {
    const broken: string[] = [];
    for (const file of markdownFiles(canonical)) {
      const text = readFileSync(file, "utf8").replace(/```[\s\S]*?```/g, "");
      for (const match of text.matchAll(/\]\(([^)\s]+)\)/g)) {
        const [path = "", anchor] = (match[1] ?? "").split("#");
        if (/^(https?:|mailto:)/.test(path)) continue;
        const target = path ? normalize(join(dirname(file), path)) : file;
        const shown = `${file.replace(root, "")} -> ${match[1]}`;
        if (!existsSync(target)) broken.push(shown);
        else if (
          anchor &&
          target.endsWith(".md") &&
          !anchors(target).has(anchor)
        )
          broken.push(shown);
      }
    }
    expect(broken).toEqual([]);
  });

  test("third-party skills keep their lock entry and their licence", () => {
    const lock = JSON.parse(
      readFileSync(join(root, "skills-lock.json"), "utf8"),
    ) as { skills: Record<string, unknown> };
    const locked = Object.keys(lock.skills);
    expect(locked.filter((name) => !skills.includes(name))).toEqual([]);
    // Repository-owned skills and the manually vendored, attributed Emil skill.
    const allowlisted = [
      "1password",
      "copilotkit",
      "errors",
      "graphify",
      "implement",
      "linear-task",
      "mastra",
      "next-task",
      "openbot",
      "openbot-copy",
      "openbot-data-access",
      "openbot-screen-layout",
      "praudit",
      "railway",
      "review",
      "supabase",
      "task-verifier",
      "tasks",
      "testing",
      "break-ui",
    ];
    expect(
      skills.filter(
        (name) => !locked.includes(name) && !allowlisted.includes(name),
      ),
    ).toEqual([]);
    expect(allowlisted.filter((name) => !skills.includes(name))).toEqual([]);
    const emilReadme = readFileSync(
      join(canonical, "EMIL-SKILLS-README.md"),
      "utf8",
    );
    expect(emilReadme).toContain(
      "MIT licence in `EMIL-SKILLS-LICENSE`:\n\nbreak-ui.",
    );
    // The skills the attribution file says came from jakubkrehel/skills must be in the lock.
    const readme = readFileSync(
      join(canonical, "JAKUB-SKILLS-README.md"),
      "utf8",
    );
    const listed = /MIT licence in `JAKUB-SKILLS-LICENSE`:\s+([\s\S]*?)\.\n/
      .exec(readme)?.[1]
      ?.split(/,\s*/)
      .map((name) => name.trim());
    expect(listed?.length).toBeGreaterThan(0);
    expect((listed ?? []).filter((name) => !locked.includes(name))).toEqual([]);
    for (const licence of ["JAKUB-SKILLS-LICENSE", "EMIL-SKILLS-LICENSE"])
      expect(existsSync(join(canonical, licence))).toBe(true);
    expect(existsSync(join(canonical, "impeccable", "LICENSE"))).toBe(true);
  });
});
