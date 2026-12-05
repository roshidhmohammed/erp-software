import { UserModel, type User } from "./user.model";

export type EmployeeFilter = {
  search?: string;
  status?: "active" | "invited" | "inactive";
};

function employeeQuery(filter: EmployeeFilter = {}) {
  const query: Record<string, unknown> = { roles: "employee" };
  if (filter.status === "active") {
    query.registrationStatus = "registered";
    query.isActive = true;
  } else if (filter.status === "invited") {
    query.registrationStatus = "invited";
  } else if (filter.status === "inactive") {
    query.registrationStatus = "registered";
    query.isActive = false;
  }
  if (filter.search?.trim()) {
    const search = filter.search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    query.$or = [
      { email: { $regex: search, $options: "i" } },
      { firstName: { $regex: search, $options: "i" } },
      { lastName: { $regex: search, $options: "i" } }
    ];
  }
  return query;
}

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
    firstName?: string;
    lastName?: string;
  }) {
    const profile = {
      ...(input.firstName ? { firstName: input.firstName } : {}),
      ...(input.lastName ? { lastName: input.lastName } : {})
    };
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
          ...profile,
          isActive: true,
          registrationStatus: "registered"
        }
      },
      { new: true, runValidators: true }
    ).select("-passwordHash").lean();
  }
  list(skip: number, limit: number, filter: EmployeeFilter = {}) {
    return UserModel.find(employeeQuery(filter)).select("-passwordHash").sort({ createdAt: -1 }).skip(skip).limit(limit).lean();
  }
  count(filter: EmployeeFilter = {}) {
    return UserModel.countDocuments(employeeQuery(filter));
  }
  async summary() {
    const employeeFilter = { roles: "employee" };
    const [total, active, invited] = await Promise.all([
      UserModel.countDocuments(employeeFilter),
      UserModel.countDocuments({ ...employeeFilter, registrationStatus: "registered", isActive: true }),
      UserModel.countDocuments({ ...employeeFilter, registrationStatus: "invited" })
    ]);
    return { total, active, invited, departments: 0 };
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
