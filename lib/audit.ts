import "server-only";
import { db } from "@/lib/db";
import type { AuditAction } from "@prisma/client";
import { headers } from "next/headers";
import { getClientIp } from "@/lib/rate-limit";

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
    const ipRaw = await getClientIp();
    const ipAddress = ipRaw !== "unknown" ? ipRaw : undefined;
    const userAgent = headersList.get("user-agent") ?? undefined;

    await db.auditLog.create({
      data: {
        action: params.action,
        entityType: params.entityType,
        entityId: params.entityId,
        userId: params.userId,
        organizationId: params.organizationId,
        metadata: params.metadata ?? {},
        ipAddress,
        userAgent,
      },
    });
  } catch (error) {
    // Audit log failures should not break the main flow
    console.error("[AuditLog] Failed to log event:", error);
  }
}
