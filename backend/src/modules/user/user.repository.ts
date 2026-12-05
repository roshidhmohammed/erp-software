import { UserModel, type User } from "./user.model";

export class UserRepository {
  findByEmailWithPassword(email: string) {
    return UserModel.findOne({ email: email.toLowerCase() }).select("+passwordHash").lean();
  }
  findById(id: string) {
    return UserModel.findById(id).select("-passwordHash").lean();
  }
  findByIdWithPassword(id: string) {
    return UserModel.findById(id).select("+passwordHash").lean();
  }
  create(input: Pick<User, "email" | "firstName" | "lastName" | "passwordHash"> & {
    roles?: string[];
    permissions?: string[];
    mfaEnabled?: boolean;
  }) {
    return UserModel.create(input);
  }
  list(skip: number, limit: number) {
    return UserModel.find().select("-passwordHash").sort({ createdAt: -1 }).skip(skip).limit(limit).lean();
  }
  count() {
    return UserModel.countDocuments();
  }
  update(id: string, input: Record<string, unknown>) {
    return UserModel.findByIdAndUpdate(id, input, { new: true, runValidators: true }).select("-passwordHash").lean();
  }
  delete(id: string) {
    return UserModel.findByIdAndDelete(id).lean();
  }
}
