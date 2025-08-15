import { NextResponse } from "next/server";
import { prisma } from "@/helpers/prismaHelper";

export async function GET(req: Request) {
  try {
    const users = await prisma.user.findMany({
      select: { id: true, name: true, email: true },
    });

    return NextResponse.json(users); // no need for { data: users }, simplifies client
  } catch (err: any) {
    console.error("FETCH USERS ERROR:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
