import { describe, it, expect } from "vitest";
import {
  createOrganizationSchema,
  updateOrganizationSchema,
  inviteMemberSchema,
} from "@/lib/validations/organization";

describe("createOrganizationSchema", () => {
  it("accepts valid name and slug", () => {
    const result = createOrganizationSchema.safeParse({
      name: "My Org",
      slug: "my-org",
    });
    expect(result.success).toBe(true);
  });

  it("rejects empty name", () => {
    const result = createOrganizationSchema.safeParse({
      name: "",
      slug: "my-org",
    });
    expect(result.success).toBe(false);
  });

  it("rejects name longer than 100 characters", () => {
    const result = createOrganizationSchema.safeParse({
      name: "a".repeat(101),
      slug: "my-org",
    });
    expect(result.success).toBe(false);
  });

  it("rejects slug with uppercase letters", () => {
    const result = createOrganizationSchema.safeParse({
      name: "My Org",
      slug: "My-Org",
    });
    expect(result.success).toBe(false);
  });

  it("rejects slug with spaces", () => {
    const result = createOrganizationSchema.safeParse({
      name: "My Org",
      slug: "my org",
    });
    expect(result.success).toBe(false);
  });

  it("rejects slug with special characters", () => {
    const result = createOrganizationSchema.safeParse({
      name: "My Org",
      slug: "my_org!",
    });
    expect(result.success).toBe(false);
  });

  it("accepts slug with hyphens and digits", () => {
    const result = createOrganizationSchema.safeParse({
      name: "Org 123",
      slug: "org-123",
    });
    expect(result.success).toBe(true);
  });

  it("rejects slug longer than 50 characters", () => {
    const result = createOrganizationSchema.safeParse({
      name: "My Org",
      slug: "a".repeat(51),
    });
    expect(result.success).toBe(false);
  });
});

describe("updateOrganizationSchema", () => {
  it("accepts partial update with version", () => {
    const result = updateOrganizationSchema.safeParse({
      name: "Updated Org",
      version: 1,
    });
    expect(result.success).toBe(true);
  });

  it("accepts version-only update (no name or slug)", () => {
    const result = updateOrganizationSchema.safeParse({ version: 0 });
    expect(result.success).toBe(true);
  });

  it("rejects missing version", () => {
    const result = updateOrganizationSchema.safeParse({ name: "Updated Org" });
    expect(result.success).toBe(false);
  });

  it("rejects negative version", () => {
    const result = updateOrganizationSchema.safeParse({
      name: "Org",
      version: -1,
    });
    expect(result.success).toBe(false);
  });

  it("rejects non-integer version", () => {
    const result = updateOrganizationSchema.safeParse({
      version: 1.5,
    });
    expect(result.success).toBe(false);
  });
});

describe("inviteMemberSchema", () => {
  it("accepts valid invite", () => {
    const result = inviteMemberSchema.safeParse({
      email: "user@example.com",
      role: "MEMBER",
      organizationId: "clxxxxxxxxxxxxxxxxxxxxxxxxx",
    });
    expect(result.success).toBe(true);
  });

  it("accepts all valid roles", () => {
    for (const role of ["ADMIN", "MEMBER", "VIEWER"] as const) {
      const result = inviteMemberSchema.safeParse({
        email: "user@example.com",
        role,
        organizationId: "clxxxxxxxxxxxxxxxxxxxxxxxxx",
      });
      expect(result.success).toBe(true);
    }
  });

  it("rejects invalid role", () => {
    const result = inviteMemberSchema.safeParse({
      email: "user@example.com",
      role: "OWNER",
      organizationId: "clxxxxxxxxxxxxxxxxxxxxxxxxx",
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid email", () => {
    const result = inviteMemberSchema.safeParse({
      email: "not-email",
      role: "MEMBER",
      organizationId: "clxxxxxxxxxxxxxxxxxxxxxxxxx",
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid organizationId (not cuid)", () => {
    const result = inviteMemberSchema.safeParse({
      email: "user@example.com",
      role: "ADMIN",
      organizationId: "not-a-cuid",
    });
    expect(result.success).toBe(false);
  });
});
