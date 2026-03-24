import { signInSchema } from "@/lib/validations/auth";
import { verifyPassword } from "@/lib/auth/password";
import { findUserByEmail } from "@/server/repositories/user-repository";

export async function authenticateUser(input: unknown) {
  const parsed = signInSchema.safeParse(input);

  if (!parsed.success) {
    return null;
  }

  const user = await findUserByEmail(parsed.data.email);

  if (!user) {
    return null;
  }

  const isValid = await verifyPassword(parsed.data.password, user.passwordHash);
  return isValid ? user : null;
}
