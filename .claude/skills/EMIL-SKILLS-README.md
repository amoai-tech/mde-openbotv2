# Emil Kowalski's skills

These skills come from [emilkowalski/skills](https://github.com/emilkowalski/skills) at commit
`cdc447ac47ade70daa931b5134a56f9ba0b26e95`, under the MIT licence in `EMIL-SKILLS-LICENSE`:

break-ui.

Only `break-ui` is kept. It is manually vendored and explicitly allowlisted in `scripts/skills.test.ts` rather than installed through the skill lockfile. The animation, motion, gesture, Swift, Expo, native-mobile, prototyping and UI-library selection skills from the same
source were removed because OpenBot does not use them. It is copied as it is, apart from one edit: its pointers to the removed
sibling skills were reworded. Where one disagrees with OpenBot's own rules
([docs/design-system.md](../../docs/design-system.md), [docs/app-guidelines.md](../../docs/app-guidelines.md),
the `openbot-*` skills), OpenBot's rules win: no new token without agreeing it first, no second look,
and a change to a primitive lands in a pull request of its own.

To update it, copy `skills/break-ui` of a newer commit over this folder, reapply the edit above and change the commit above.
