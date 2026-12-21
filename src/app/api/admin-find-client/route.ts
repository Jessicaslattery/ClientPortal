"use server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const name = searchParams.get("name") ?? "";

  const clients = await prisma.clientProfile.findMany({
    where: {
      OR: [
        { founderName: { contains: name, mode: "insensitive" } },
        { businessName: { contains: name, mode: "insensitive" } },
        { email: { contains: name, mode: "insensitive" } },
      ],
    },
    select: { id: true, founderName: true, businessName: true, email: true, isActive: true },
  });

  return NextResponse.json(clients);
}

export async function DELETE(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

  // Delete user (cascades to clientProfile and all related data)
  const profile = await prisma.clientProfile.findUnique({
    where: { id },
    select: { userId: true, founderName: true, email: true },
  });
  if (!profile) return NextResponse.json({ error: "not found" }, { status: 404 });

  await prisma.user.delete({ where: { id: profile.userId } });

  return NextResponse.json({ deleted: true, name: profile.founderName, email: profile.email });
}
