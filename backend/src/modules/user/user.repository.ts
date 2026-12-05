import { UserModel, type User } from "./user.model";

export class UserRepository {
  findByEmail(email: string) {
    return UserModel.findOne({ email: email.toLowerCase() }).select("-passwordHash").lean();
  }
  findByEmailWithPassword(email: string) {
    return UserModel.findOne({ email: email.toLowerCase() }).select("+passwordHash").lean();
  }
  findById(id: string) {
    return UserModel.findById(id).select("-passwordHash").lean();
  }
  findByIdWithPassword(id: string) {
    return UserModel.findById(id).select("+passwordHash").lean();
  }
  findEmployeeById(id: string) {
    return UserModel.findOne({ _id: id, roles: "employee" }).select("-passwordHash").lean();
  }
  create(input: Pick<User, "email" | "firstName" | "lastName" | "passwordHash"> & {
    roles?: string[];
    permissions?: string[];
    mfaEnabled?: boolean;
  }) {
    return UserModel.create(input);
  }
  createEmployeeInvitation(email: string) {
    return UserModel.create({
      email: email.toLowerCase(),
      isActive: false,
      registrationStatus: "invited",
      roles: ["employee"],
      permissions: []
    });
  }
  registerEmployeeInvitation(input: {
    email: string;
    passwordHash: string;
    firstName: string;
    lastName: string;
  }) {
    return UserModel.findOneAndUpdate(
      {
        email: input.email.toLowerCase(),
        roles: "employee",
        registrationStatus: "invited",
        passwordHash: { $exists: false }
      },
      {
        $set: {
          passwordHash: input.passwordHash,
          firstName: input.firstName,
          lastName: input.lastName,
          isActive: true,
          registrationStatus: "registered"
        }
      },
      { new: true, runValidators: true }
    ).select("-passwordHash").lean();
  }
  list(skip: number, limit: number) {
    return UserModel.find({ roles: "employee" }).select("-passwordHash").sort({ createdAt: -1 }).skip(skip).limit(limit).lean();
  }
  count() {
    return UserModel.countDocuments({ roles: "employee" });
  }
  updateEmployee(id: string, input: Record<string, unknown>) {
    return UserModel.findOneAndUpdate(
      { _id: id, roles: "employee" },
      input,
      { new: true, runValidators: true }
    ).select("-passwordHash").lean();
  }
  deleteEmployee(id: string) {
    return UserModel.findOneAndDelete({ _id: id, roles: "employee" }).lean();
  }
}
