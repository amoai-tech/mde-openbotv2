import { expect, test } from "bun:test";
import {
  isNewer,
  newerFirst,
  newest,
  olderFirst,
  resultOf,
  supersededBy,
} from "./run-order";

const a = {
  id: 1,
  created_at: "2026-12-20T00:00:00Z",
  workflow_id: 1,
  head_sha: "a",
  conclusion: "cancelled",
};
const b = { ...a, id: 2, conclusion: "success" };
test("same-second ordering is independent of listing order", () => {
  expect(newerFirst(a, b)).toBeGreaterThan(0);
  expect(olderFirst(a, b)).toBeLessThan(0);
  expect(isNewer(b, a)).toBe(true);
  expect(newest([a, b])).toEqual(b);
  expect(newest([b, a])).toEqual(b);
});
test("only a later same-workflow same-commit run replaces a cancellation", () => {
  expect(supersededBy(a, [a, b])).toEqual(b);
  expect(supersededBy(a, [a])).toBeUndefined();
  expect(supersededBy(a, [a, { ...b, head_sha: "b" }])).toBeUndefined();
  expect(supersededBy(a, [a, { ...b, workflow_id: 2 }])).toBeUndefined();
  expect(resultOf([a, b])).toEqual(b);
});
test("a later rerun uses attempt start time", () => {
  const rerun = {
    ...b,
    id: 0,
    created_at: "2026-12-19T00:00:00Z",
    run_attempt: 2,
    run_started_at: "2026-12-20T00:01:00Z",
  };
  expect(supersededBy(a, [a, rerun])).toEqual(rerun);
  expect(resultOf([a, rerun])).toEqual(rerun);
});
