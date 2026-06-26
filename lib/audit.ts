import "server-only";
import { db } from "@/lib/db";
import type { AuditAction, Prisma } from "@prisma/client";
import { headers } from "next/headers";

interface LogAuditEventParams {
  action: AuditAction;
  entityType: string;
  entityId: string;
  userId?: string;
  organizationId?: string;
  metadata?: Record<string, unknown>;
}

export async function logAuditEvent(params: LogAuditEventParams): Promise<void> {
  try {
    const headersList = await headers();
    const ipAddress =
      headersList.get("x-forwarded-for")?.split(",")[0]?.trim() ??
      headersList.get("x-real-ip") ??
      undefined;
    const userAgent = headersList.get("user-agent") ?? undefined;

    await db.auditLog.create({
      data: {
        action: params.action,
        entityType: params.entityType,
        entityId: params.entityId,
        userId: params.userId,
        organizationId: params.organizationId,
        metadata: (params.metadata ?? {}) as Prisma.InputJsonValue,
        ipAddress,
        userAgent,
      },
    });
  } catch (error) {
    // Audit log failures should not break the main flow
    console.error("[AuditLog] Failed to log event:", error);
  }
}
