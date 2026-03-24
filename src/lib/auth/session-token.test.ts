import { describe, expect, it, vi } from "vitest";

import { createSessionToken, verifySessionToken } from "./session-token";

describe("session token", () => {
  it("aceita token valido dentro da expiracao", () => {
    const token = createSessionToken("user-123");

    expect(verifySessionToken(token)).toBe("user-123");
  });

  it("rejeita token adulterado", () => {
    const token = createSessionToken("user-123");
    const tampered = `${token}abc`;

    expect(verifySessionToken(tampered)).toBeNull();
  });

  it("rejeita token expirado", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-03-24T10:00:00.000Z"));

    const token = createSessionToken("user-123");

    vi.advanceTimersByTime(8 * 60 * 60 * 1000 + 1);

    expect(verifySessionToken(token)).toBeNull();

    vi.useRealTimers();
  });
});
