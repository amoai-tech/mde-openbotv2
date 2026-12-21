# CI review and PR follow-up

Read the [CI workflow](../../../../.github/workflows/ci.yml), the [change classifier](../../../../scripts/ci-changes.ts) and its [test](../../../../scripts/ci-changes.test.ts) before proposing a CI change. Check the exact run, the first failing job and the real error. A failing aggregate job is a symptom, not the cause.

- Protect least privilege, pinned actions, trusted inputs, required checks, branch rules and the untrusted-PR boundary.
- Check the full ordered path allowlists, trigger and reusable-workflow input semantics, cancellation and fork concurrency. Add negative cases for broad globs and exclusions. Compare job results and skipped checks with the changed paths.
- Keep browser coverage when reducing runner load: split a suite only with proof that no file is dropped or duplicated. A timing test keeps its threshold.
- For downstream impact, name the deciding invariant and run a test that fails if it is false. Follow data contracts and callers beyond grep.
- This repository is public. PR titles, PR bodies and tracked files pass `scripts/public-text.ts`, and the PR body's `## Changelog` is `none` or bold-headed notes (`scripts/release-notes.ts`).
- PR sequence: check conflicts → verify each comment against the head → batch related valid fixes → test → push → reply and resolve with evidence → read the latest CI. A new push cancels in-flight runs, so push in batches. Re-run failed jobs only for a transient failure on an unchanged head; never hide a persistent one.
- A dismissed review is not an approval. Never waive a valid objection or a required check; note obsolete bot feedback and follow the repository's policy.
