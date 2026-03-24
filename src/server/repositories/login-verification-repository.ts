import { prisma } from "@/lib/db/prisma";

export async function invalidateActiveLoginVerifications(userId: string) {
  await prisma.loginVerification.updateMany({
    where: {
      userId,
      consumedAt: null,
      expiresAt: {
        gt: new Date(),
      },
    },
    data: {
      consumedAt: new Date(),
    },
  });
}

export async function createLoginVerification(input: {
  userId: string;
  codeHash: string;
  expiresAt: Date;
}) {
  return prisma.loginVerification.create({
    data: {
      userId: input.userId,
      codeHash: input.codeHash,
      expiresAt: input.expiresAt,
    },
  });
}

export async function findLoginVerificationById(id: string) {
  return prisma.loginVerification.findUnique({
    where: {
      id,
    },
  });
}

export async function markLoginVerificationConsumed(id: string) {
  return prisma.loginVerification.update({
    where: {
      id,
    },
    data: {
      consumedAt: new Date(),
    },
  });
}

export async function registerLoginVerificationAttempt(id: string) {
  return prisma.loginVerification.update({
    where: {
      id,
    },
    data: {
      attempts: {
        increment: 1,
      },
    },
  });
}
