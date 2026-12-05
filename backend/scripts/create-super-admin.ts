import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { z } from "zod";
import { connectDatabase, disconnectDatabase } from "../src/infrastructure/database/mongoose.connection";
import { UserModel } from "../src/modules/user/user.model";
import { PasswordService } from "../src/infrastructure/security/password.service";

const accountInputSchema = z.object({
  email: z.email(),
  password: z.string().min(12).max(128),
  firstName: z.string().trim().min(1).max(100),
  lastName: z.string().trim().min(1).max(100)
});

async function promptPassword(): Promise<string> {
  if (!stdin.isTTY || typeof stdin.setRawMode !== "function") {
    const rl = createInterface({ input: stdin, output: stdout });
    try {
      return await rl.question("Password (12+ characters): ");
    } finally {
      rl.close();
    }
  }

  stdout.write("Password (12+ characters): ");
  stdin.setRawMode(true);
  stdin.setEncoding("utf8");
  stdin.resume();

  return new Promise((resolve, reject) => {
    let password = "";

    const finish = (error?: Error) => {
      stdin.removeListener("data", onData);
      stdin.setRawMode(false);
      stdin.pause();
      stdout.write("\n");
      if (error) reject(error);
      else resolve(password);
    };

    const onData = (key: string) => {
      if (key === "\u0003") return finish(new Error("Creation cancelled"));
      if (key === "\r" || key === "\n") return finish();
      if (key === "\u007f" || key === "\b") {
        password = password.slice(0, -1);
        return;
      }
      if (key >= " " && key !== "\u007f") password += key;
    };

    stdin.on("data", onData);
  });
}

async function main() {
  const [providedEmail, providedPassword, providedFirstName, providedLastName] = process.argv.slice(2);
  const rl = createInterface({ input: stdin, output: stdout });
  let email = providedEmail;
  let password = providedPassword;
  let firstName = providedFirstName;
  let lastName = providedLastName;

  try {
    if (!email) email = await rl.question("Email: ");
    if (!firstName) firstName = (await rl.question("First name [Super]: ")).trim() || "Super";
    if (!lastName) lastName = (await rl.question("Last name [Admin]: ")).trim() || "Admin";
    rl.close();
    if (!password) password = await promptPassword();

    const input = accountInputSchema.parse({
      email: email.trim(),
      password,
      firstName: firstName || "Super",
      lastName: lastName || "Admin"
    });

    await connectDatabase();
    try {
      const passwordHash = await new PasswordService().hash(input.password);
      const admin = await UserModel.create({
        email: input.email,
        passwordHash,
        firstName: input.firstName,
        lastName: input.lastName,
        roles: ["super-admin"],
        mfaEnabled: false,
        permissions: ["admin:manage", "admin:manage-employees", "admin:manage-roles"]
      });
      console.log(`Super admin created: ${admin.email}`);
    } finally {
      await disconnectDatabase();
    }
  } finally {
    rl.close();
  }
}

main().catch((error) => {
  console.error(error instanceof z.ZodError
    ? error.issues.map((issue) => issue.message).join(", ")
    : error instanceof Error ? error.message : error);
  process.exit(1);
});
