import { afterEach, describe, expect, it, vi } from "vitest";

describe("serverEnv", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it("rejects a missing DATABASE_URL", async () => {
    vi.stubEnv("DATABASE_URL", "");
    const { serverEnv } = await import("./env");
    expect(() => serverEnv()).toThrow();
  });

  it("accepts a valid DATABASE_URL", async () => {
    vi.stubEnv("DATABASE_URL", "postgresql://u:p@localhost/db");
    const { serverEnv } = await import("./env");
    expect(serverEnv().DATABASE_URL).toBe("postgresql://u:p@localhost/db");
  });
});
