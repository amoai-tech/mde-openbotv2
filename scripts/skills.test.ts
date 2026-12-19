/**
 * The developer skills (coding-agent instructions, not Ask MDE customer skills) stay loadable:
 * Claude Code reads the canonical folder, Codex reads one link per skill, and no skill points at a
 * file or skill that is not there. Nothing here runs a model.
 */
import { describe, expect, test } from "bun:test";
import {
  existsSync,
  lstatSync,
  readdirSync,
  readFileSync,
  realpathSync,
} from "node:fs";
import { dirname, join, normalize } from "node:path";

const root = join(import.meta.dir, "..");
const canonical = join(root, ".claude", "skills");
const codex = join(root, ".agents", "skills");

const skills = readdirSync(canonical, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort();

function markdownFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return markdownFiles(path);
    return entry.name.endsWith(".md") ? [path] : [];
  });
}

describe("developer skills", () => {
  test("each skill has a SKILL.md whose name is its folder and which says when to use it", () => {
    expect(skills.length).toBeGreaterThan(0);
    for (const skill of skills) {
      const text = readFileSync(join(canonical, skill, "SKILL.md"), "utf8");
      const head = /^---\n([\s\S]*?)\n---\n/.exec(text)?.[1] ?? "";
      const name = /^name:\s*(.+)$/m
        .exec(head)?.[1]
        ?.trim()
        .replace(/^"|"$/g, "");
      expect({ skill, name }).toEqual({ skill, name: skill });
      expect({ skill, described: /^description:\s*\S/m.test(head) }).toEqual({
        skill,
        described: true,
      });
    }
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

  test("every relative link in the skills' Markdown reaches a file", () => {
    const broken: string[] = [];
    for (const file of markdownFiles(canonical)) {
      // impeccable is third-party and keeps its own references; its links are not ours to police.
      if (file.includes(`${join(canonical, "impeccable")}/`)) continue;
      const text = readFileSync(file, "utf8").replace(/```[\s\S]*?```/g, "");
      for (const match of text.matchAll(/\]\(([^)\s]+)\)/g)) {
        const target = match[1]?.split("#")[0] ?? "";
        if (!target || /^(https?:|mailto:)/.test(target)) continue;
        if (!existsSync(normalize(join(dirname(file), target))))
          broken.push(`${file.replace(root, "")} -> ${target}`);
      }
    }
    expect(broken).toEqual([]);
  });

  test("the lock file lists only skills that are present", () => {
    const lock = JSON.parse(
      readFileSync(join(root, "skills-lock.json"), "utf8"),
    ) as { skills: Record<string, unknown> };
    const missing = Object.keys(lock.skills).filter(
      (name) => !skills.includes(name),
    );
    expect(missing).toEqual([]);
  });
});
