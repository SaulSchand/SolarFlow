import { NextResponse } from "next/server";

import { listUsers } from "@/server/repositories/user-repository";

export async function GET() {
  const users = await listUsers();

  return NextResponse.json(
    users.map((user) => ({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    })),
  );
}
