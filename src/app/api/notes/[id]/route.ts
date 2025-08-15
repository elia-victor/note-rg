import { NextResponse } from "next/server";
import { prisma } from "@/helpers/prismaHelper";

export async function GET(req: Request, { params }: { params: { id: string } }) {
  try {
    const note = await prisma.note.findUnique({
      where: { id: params.id },
      include: { owner: true },
    });

    if (!note || note.deletedAt) {
      return NextResponse.json({ error: "Note not found" }, { status: 404 });
    }

    return NextResponse.json(note);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PUT(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { title, content, visibility, sharedWith } = await req.json();

    if (!title || !content) {
      return NextResponse.json(
        { error: "Title and content required" },
        { status: 400 }
      );
    }

    // Update note and replace shared users in one query
    const updatedNote = await prisma.note.update({
      where: { id: params.id },
      data: {
        title,
        content,
        visibility,
        sharedWith: sharedWith
          ? { set: sharedWith.map((id: string) => ({ id })) }
          : undefined,
      },
      include: {
        sharedWith: true
      },
    });

    return NextResponse.json(updatedNote);
  } catch (err: any) {
    console.error("UPDATE NOTE ERROR:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  try {
    const deleted = await prisma.note.update({
      where: { id: params.id },
      data: { deletedAt: new Date() },
    });

    return NextResponse.json({ message: "Note deleted", deleted });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
