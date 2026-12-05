import mongoose, { Schema } from "mongoose";

const auditLogSchema = new Schema({
  actorId: { type: Schema.Types.ObjectId, required: false },
  actorType: { type: String, enum: ["employee", "super-admin", "system"], required: true },
  action: { type: String, required: true, index: true },
  outcome: { type: String, enum: ["success", "failure"], required: true },
  requestId: { type: String, required: false },
  ip: { type: String, required: false },
  metadata: { type: Schema.Types.Mixed, required: false }
}, { timestamps: true, immutable: true });

export const AuditLogModel = mongoose.model("AuditLog", auditLogSchema);
