import mongoose, { Schema, type InferSchemaType } from "mongoose";

const authSessionSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, required: true, index: true },
  sessionId: { type: String, required: true, unique: true },
  refreshTokenHash: { type: String, required: true },
  tokenFamily: { type: String, required: true, index: true },
  isRevoked: { type: Boolean, default: false, index: true },
  expiresAt: { type: Date, required: true },
  lastUsedAt: { type: Date, default: Date.now },
  revokedAt: { type: Date }
}, { timestamps: true });

authSessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export type AuthSession = InferSchemaType<typeof authSessionSchema> & { _id: mongoose.Types.ObjectId };
export const AuthSessionModel = mongoose.model("AuthSession", authSessionSchema);
