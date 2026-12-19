# Developer skills

`.claude/skills/` is canonical. Claude Code reads it directly. Codex reads `.agents/skills/`, which holds one symlink per skill pointing back here (no copies). When you add or remove a skill, add or remove its link: `ln -s ../../.claude/skills/<name> .agents/skills/<name>`.

These are coding-agent skills, not the customer skills of Ask MDE (those belong in `config/mde/`, see [file structure](../../docs/mde/file-structure.md)). Pick one primary skill by the outcome you need, read its `SKILL.md` and only the references it points to. A simple explanation needs no skill. Specialists supplement an execution skill. High-risk completion needs independent verification.

## Delivery

| Skill | Select when |
| --- | --- |
| [tasks](tasks/SKILL.md) | Running a substantial Linear task: worktrees, slices, PR, handoff |
| [next-task](next-task/SKILL.md) | Selecting, joining or resuming a workstream on a shared task or PR |
| [linear-task](linear-task/SKILL.md) | Creating, auditing or updating Linear issues and plans |
| [implement](implement/SKILL.md) | A focused code change with a known outcome |
| [errors](errors/SKILL.md) | A failure with an unknown root cause |
| [testing](testing/SKILL.md) | Designing and running regression, browser and CI tests |
| [review](review/SKILL.md) | Reviewing a diff or fixing reviewer findings |
| [praudit](praudit/SKILL.md) | A read-only, exact-head merge-readiness verdict |
| [task-verifier](task-verifier/SKILL.md) | Independently proving Done, a journey, security or a release |

## Platform and tooling

| Skill | Select when |
| --- | --- |
| [openbot](openbot/SKILL.md) | Architecture, tenant configuration, upstream upgrades |
| [mastra](mastra/SKILL.md) | The native Mastra agent, tools, workflows, streaming |
| [copilotkit](copilotkit/SKILL.md) | Native AG-UI transport and generative UI |
| [supabase](supabase/SKILL.md) | Business database, RLS, migrations, performance |
| [railway](railway/SKILL.md) | Deploy, runtime, logs, recovery |
| [1password](1password/SKILL.md) | Secret references and authorized QA login |
| [graphify](graphify/SKILL.md) | Explicit graph or multi-file impact analysis |

## OpenBot app rules (upstream)

| Skill | Select when |
| --- | --- |
| [openbot-copy](openbot-copy/SKILL.md) | Any words a person reads in the app |
| [openbot-data-access](openbot-data-access/SKILL.md) | How the browser reads and writes server data |
| [openbot-screen-layout](openbot-screen-layout/SKILL.md) | Layout of configuration screens |

## Web design (third party)

[Emil Kowalski](EMIL-SKILLS-README.md), [Jakub Krehel](JAKUB-SKILLS-README.md) and [impeccable](impeccable/SKILL.md) skills. OpenBot's own rules ([design system](../../docs/design-system.md), [app guidelines](../../docs/app-guidelines.md), the `openbot-*` skills) win where they disagree.

| Skill | Select when |
| --- | --- |
| [better-accessibility](better-accessibility/SKILL.md) | Keyboard, focus, ARIA, names, WCAG |
| [better-layout](better-layout/SKILL.md) | Grouping, alignment, responsive structure, translated text |
| [better-typography](better-typography/SKILL.md) | Type scale, wrapping, truncation |
| [better-colors](better-colors/SKILL.md) | Palettes, tokens, contrast |
| [better-writing](better-writing/SKILL.md) | Interface copy (words still follow `openbot-copy`) |
| [better-ui](better-ui/SKILL.md) | Radius, alignment, shadows, icons |
| [better-interface](better-interface/SKILL.md) | One ranked review of a screen across the `better-*` skills |
| [interface-review](interface-review/SKILL.md) | Reviewing the interface problems a diff or PR introduced |
| [break-ui](break-ui/SKILL.md) | Testing UI against worst-case data |
| [impeccable](impeccable/SKILL.md) | Design critique and polish; the desktop workbench prompts call its commands |

| [mobile-native](mobile-native/SKILL.md) | Mobile web viewport, touch, safe areas and real-device testing |
| [prototype](prototype/SKILL.md) | Explicitly requested isolated UI variants |
| [pick-ui-library](pick-ui-library/SKILL.md) | Explicitly requested library selection; reuse installed components first |

Animation, motion, gesture, Swift and Expo skills remain excluded. These three restored skills do not authorize adding motion libraries or replacing native OpenBot components. A plain CSS transition that follows the design system needs no skill.

One edit to the native OpenBot skills: `openbot-copy`'s `description` is now quoted, because its unquoted `: ` made the frontmatter invalid YAML for a strict parser. The words are unchanged. The test in `scripts/skills.test.ts` parses every skill's frontmatter as YAML, so an upstream sync that brings the old line back fails it.
