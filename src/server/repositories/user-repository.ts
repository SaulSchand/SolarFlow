import { prisma } from "@/lib/db/prisma";
import type { User } from "@/shared/types/domain";

import { serializeUser } from "./serializers";

export async function findUserByEmail(email: string): Promise<User | null> {
  const user = await prisma.user.findUnique({
    where: {
      email: email.toLowerCase(),
    },
  });

  return user ? serializeUser(user) : null;
}

export async function findUserById(id: string): Promise<User | null> {
  const user = await prisma.user.findUnique({
    where: {
      id,
    },
  });

  return user ? serializeUser(user) : null;
}

export async function listUsers() {
  const users = await prisma.user.findMany({
    orderBy: {
      createdAt: "asc",
    },
  });

  return users.map(serializeUser);
}
