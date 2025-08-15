import { NextResponse } from "next/server";
import { prisma } from "@/helpers/prismaHelper";
import { cookies } from "next/headers";

export async function GET() {
  try {
    const cookieStore = cookies();
    const userId = cookieStore.get("userId")?.value;

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const myNotes = await prisma.note.findMany({
      where: { ownerId: userId, deletedAt: null },
      orderBy: { createdAt: "desc" },
      include: { sharedWith: true, owner: true },
    });

    const formattedMyNotes = myNotes.map((note) => ({
      id: note.id,
      title: note.title,
      content: note.content,
      visibility: note.visibility,
      ownerId: note.ownerId,
      ownerName: note.owner.name,
      createdAt: note.createdAt,
      sharedWith: (note.sharedWith ?? []).map((u) => ({
        userId: u.id,
        name: u.name,
      })),
    }));

    const otherNotes = await prisma.note.findMany({
      where: {
        deletedAt: null,
        NOT: { ownerId: userId },
        OR: [
          { sharedWith: { some: { id: userId } } },
          { visibility: "PUBLIC" },
        ],
      },
      orderBy: { createdAt: "desc" },
      include: { sharedWith: true, owner: true },
    });

    const otherNotesFormatted = otherNotes.map((note) => ({
      id: note.id,
      title: note.title,
      content: note.content,
      visibility: note.visibility,
      ownerId: note.ownerId,
      ownerName: note.owner.name,
      createdAt: note.createdAt,
      sharedWith: note.sharedWith.map((u) => ({
        userId: u.id,
        name: u.name,
      })),
    }));

    return NextResponse.json({
      userNotes: formattedMyNotes,
      sharedNotes: otherNotesFormatted,
    });
  } catch (err: any) {
    console.error("FETCH NOTES ERROR:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const cookieStore = cookies();
    const userId = cookieStore.get("userId")?.value;

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { title, content, visibility, sharedWith } = await req.json();

    if (!title || !content) {
      return NextResponse.json({ error: "Title and content required" }, { status: 400 });
    }

    // Create the note and connect shared users if provided
    const note = await prisma.note.create({
      data: {
        title,
        content,
        visibility,
        ownerId: userId,
        sharedWith: sharedWith && sharedWith.length > 0
          ? {
              connect: sharedWith.map((uid: string) => ({ id: uid })),
            }
          : undefined,
      },
      include: { sharedWith: true },
    });

    return NextResponse.json(note, { status: 201 });
  } catch (err: any) {
    console.error("CREATE NOTE ERROR:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
