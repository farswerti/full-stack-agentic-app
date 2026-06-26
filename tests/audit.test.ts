import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("@/lib/db", () => ({
  db: {
    auditLog: {
      create: vi.fn().mockResolvedValue({ id: "log-1" }),
    },
  },
}));

vi.mock("next/headers", () => ({
  headers: vi.fn().mockResolvedValue({
    get: vi.fn((name: string) => {
      if (name === "x-forwarded-for") return "192.168.1.1, 10.0.0.1";
      if (name === "user-agent") return "TestAgent/1.0";
      return null;
    }),
  }),
}));

import { logAuditEvent } from "@/lib/audit";
import { db } from "@/lib/db";

describe("logAuditEvent", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("creates an audit log entry with correct data", async () => {
    await logAuditEvent({
      action: "CREATE" as never,
      entityType: "User",
      entityId: "user-1",
      userId: "user-1",
      organizationId: "org-1",
      metadata: { key: "value" },
    });

    expect(db.auditLog.create).toHaveBeenCalledWith({
      data: {
        action: "CREATE",
        entityType: "User",
        entityId: "user-1",
        userId: "user-1",
        organizationId: "org-1",
        metadata: { key: "value" },
        ipAddress: "192.168.1.1",
        userAgent: "TestAgent/1.0",
      },
    });
  });

  it("extracts the first IP from x-forwarded-for", async () => {
    await logAuditEvent({
      action: "UPDATE" as never,
      entityType: "Org",
      entityId: "org-1",
    });

    expect(db.auditLog.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          ipAddress: "192.168.1.1",
        }),
      })
    );
  });

  it("defaults metadata to empty object when not provided", async () => {
    await logAuditEvent({
      action: "DELETE" as never,
      entityType: "User",
      entityId: "user-2",
    });

    expect(db.auditLog.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          metadata: {},
        }),
      })
    );
  });

  it("does not throw when db.auditLog.create fails", async () => {
    (db.auditLog.create as ReturnType<typeof vi.fn>).mockRejectedValueOnce(
      new Error("DB error")
    );

    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    await expect(
      logAuditEvent({
        action: "CREATE" as never,
        entityType: "User",
        entityId: "user-3",
      })
    ).resolves.toBeUndefined();

    expect(consoleSpy).toHaveBeenCalledWith(
      "[AuditLog] Failed to log event:",
      expect.any(Error)
    );

    consoleSpy.mockRestore();
  });

  it("passes optional fields as undefined when not provided", async () => {
    await logAuditEvent({
      action: "CREATE" as never,
      entityType: "Session",
      entityId: "sess-1",
    });

    expect(db.auditLog.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          userId: undefined,
          organizationId: undefined,
        }),
      })
    );
  });
});
