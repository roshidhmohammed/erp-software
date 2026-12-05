import { UserRepository } from "../user/user.repository";
import { PasswordService } from "../../infrastructure/security/password.service";
import { SessionRepository } from "../auth/session/session.repository";
import { NotFoundError } from "../../shared/errors/app-error";

export class EmployeeService {
  constructor(
    private readonly repository = new UserRepository(),
    private readonly passwords = new PasswordService(),
    private readonly sessions = new SessionRepository()
  ) {}

  async create(input: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    roles?: string[];
    permissions?: string[];
  }) {
    const passwordHash = await this.passwords.hash(input.password);
    return this.repository.create({
      email: input.email,
      passwordHash,
      firstName: input.firstName,
      lastName: input.lastName,
      roles: input.roles,
      permissions: input.permissions
    });
  }
  async list(page: number, limit: number) {
    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([this.repository.list(skip, limit), this.repository.count()]);
    return { items, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } };
  }
  async get(id: string) {
    const employee = await this.repository.findById(id);
    if (!employee) throw new NotFoundError("Employee not found");
    return employee;
  }
  async update(id: string, input: Record<string, unknown>) {
    const employee = await this.repository.update(id, input);
    if (!employee) throw new NotFoundError("Employee not found");
    if (input.isActive === false) await this.sessions.revokeAll(id);
    return employee;
  }
  async delete(id: string) {
    const employee = await this.repository.delete(id);
    if (!employee) throw new NotFoundError("Employee not found");
    await this.sessions.revokeAll(id);
  }
}
