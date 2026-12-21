import { expect, test } from "bun:test";
import { profileBindAddress, serveProfile } from "../examples/mde/data/server";

test("private readiness rejects overlapping probes and recovers", async () => {
  let calls = 0;
  let release!: () => void;
  let entered!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  const started = new Promise<void>((resolve) => {
    entered = resolve;
  });
  const server = serveProfile(
    async () => new Response(null, { status: 404 }),
    "127.0.0.1",
    0,
    async () => {
      calls++;
      entered();
      await gate;
    },
  );
  try {
    const url = new URL("/ready", server.url);
    const first = fetch(url);
    await started;
    expect((await fetch(url)).status).toBe(503);
    expect(calls).toBe(1);
    release();
    expect((await first).status).toBe(200);
    expect((await fetch(url)).status).toBe(200);
    expect(calls).toBe(2);
  } finally {
    release();
    await server.stop(true);
  }
});

test("profile bind defaults to loopback and requires explicit wildcard configuration", () => {
  expect(profileBindAddress({})).toBe("127.0.0.1");
  expect(profileBindAddress({ MDE_PROFILE_BIND: "::1" })).toBe("::1");
  expect(profileBindAddress({ MDE_PROFILE_BIND: "::" })).toBe("::");
  expect(() => profileBindAddress({ MDE_PROFILE_BIND: "0.0.0.0" })).toThrow();
  expect(() => profileBindAddress({ MDE_PROFILE_BIND: "" })).toThrow();
});
