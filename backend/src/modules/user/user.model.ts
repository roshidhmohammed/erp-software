import mongoose, { Schema, type InferSchemaType } from "mongoose";

export const USER_ROLES = [
  "employee",
  "super-admin",
] as const;
export const USER_PERMISSIONS = [
  "employee:read",
  "employee:create",
  "employee:update",
  "employee:delete",
  "admin:manage",
  "admin:manage-employees",
  "admin:manage-roles",
] as const;

const userSchema = new Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: { type: String, required: true, select: false },
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    isActive: { type: Boolean, default: true, index: true },
    roles: [
      { type: String, enum: USER_ROLES, required: true, default: ["employee"] },
    ],
    permissions: [{ type: String, enum: USER_PERMISSIONS, default: [] }]
  },
  { timestamps: true },
);

export type User = InferSchemaType<typeof userSchema> & {
  _id: mongoose.Types.ObjectId;
};
export const UserModel = mongoose.model("User", userSchema);
