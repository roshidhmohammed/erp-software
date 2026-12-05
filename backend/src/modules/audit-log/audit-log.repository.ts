import { AuditLogModel } from "./audit-log.model";

export class AuditLogRepository {
  create(input: {
    actorId?: string;
    actorType: "employee" | "super-admin" | "system";
    action: string;
    outcome: "success" | "failure";
    requestId?: string;
    ip?: string;
    metadata?: Record<string, unknown>;
  }) {
    return AuditLogModel.create(input);
  }
}
