import { UserRepository, type EmployeeFilter } from "../user/user.repository";
import { PasswordService } from "../../infrastructure/security/password.service";
import { SessionRepository } from "../auth/session/session.repository";
import { ConflictError, NotFoundError } from "../../shared/errors/app-error";

export class EmployeeService {
  constructor(
    private readonly repository = new UserRepository(),
    private readonly passwords = new PasswordService(),
    private readonly sessions = new SessionRepository()
  ) {}

  async invite(email: string) {
    if (await this.repository.findByEmail(email)) {
      throw new ConflictError("This email is already registered or invited");
    }

    try {
      return await this.repository.createEmployeeInvitation(email);
    } catch (error) {
      if ((error as { code?: number }).code === 11000) {
        throw new ConflictError("This email is already registered or invited");
      }
      throw error;
    }
  }
  async register(input: {
    email: string;
    password: string;
    firstName?: string;
    lastName?: string;
  }) {
    const passwordHash = await this.passwords.hash(input.password);
    const user = await this.repository.registerEmployeeInvitation({
      email: input.email,
      passwordHash,
      firstName: input.firstName,
      lastName: input.lastName
    });
    if (!user) {
      throw new ConflictError("This email has no pending employee invitation or is already registered");
    }
    return user;
  }
  async list(page: number, limit: number, filter: EmployeeFilter = {}) {
    const skip = (page - 1) * limit;
    const [employees, total] = await Promise.all([
      this.repository.list(skip, limit, filter),
      this.repository.count(filter)
    ]);
    const items = employees.map((employee) => ({
      ...employee,
      status: employee.registrationStatus === "invited"
        ? "invited"
        : employee.isActive ? "active" : "inactive"
    }));
    return { items, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } };
  }
  summary() {
    return this.repository.summary();
  }
  async get(id: string) {
    const employee = await this.repository.findEmployeeById(id);
    if (!employee) throw new NotFoundError("Employee not found");
    return employee;
  }
  async update(id: string, input: Record<string, unknown>) {
    const update = {
      ...input,
      ...(typeof input.email === "string" ? { email: input.email.trim().toLowerCase() } : {})
    };
    const employee = await this.repository.updateEmployee(id, update);
    if (!employee) throw new NotFoundError("Employee not found");
    if (input.isActive === false) await this.sessions.revokeAll(id);
    return {
      ...employee,
      status: employee.registrationStatus === "invited"
        ? "invited"
        : employee.isActive ? "active" : "inactive"
    };
  }
  async delete(id: string) {
    const employee = await this.repository.deleteEmployee(id);
    if (!employee) throw new NotFoundError("Employee not found");
    await this.sessions.revokeAll(id);
  }
}
