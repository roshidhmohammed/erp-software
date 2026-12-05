import { AuthSessionModel } from "./session.model";

export class SessionRepository {
  create(input: {
    userId: string;
    sessionId: string;
    refreshTokenHash: string;
    tokenFamily: string;
    expiresAt: Date;
  }) {
    return AuthSessionModel.create(input);
  }
  findActive(sessionId: string) {
    return AuthSessionModel.findOne({
      sessionId,
      isRevoked: false,
      expiresAt: { $gt: new Date() }
    }).lean();
  }
  rotate(sessionId: string, expectedHash: string, nextHash: string, expiresAt: Date) {
    return AuthSessionModel.findOneAndUpdate(
      { sessionId, refreshTokenHash: expectedHash, isRevoked: false, expiresAt: { $gt: new Date() } },
      { $set: { refreshTokenHash: nextHash, expiresAt, lastUsedAt: new Date() } },
      { new: true }
    ).lean();
  }
  revoke(sessionId: string) {
    return AuthSessionModel.updateOne(
      { sessionId, isRevoked: false },
      { $set: { isRevoked: true, revokedAt: new Date() } }
    );
  }
  revokeAll(userId: string) {
    return AuthSessionModel.updateMany(
      { userId, isRevoked: false },
      { $set: { isRevoked: true, revokedAt: new Date() } }
    );
  }
  revokeFamily(tokenFamily: string) {
    return AuthSessionModel.updateMany(
      { tokenFamily, isRevoked: false },
      { $set: { isRevoked: true, revokedAt: new Date() } }
    );
  }
}
