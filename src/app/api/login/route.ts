import { NextResponse } from "next/server";
import { prisma } from "@/helpers/prismaHelper";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "your_super_secret_key";

export async function POST(req: Request) {
  const { email, password } = await req.json();

  if (!email || !password) {
    return NextResponse.json({ error: "Email and password required" }, { status: 400 });
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });

  // Create JWT token
  const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: "1d" });

  const response = NextResponse.json({ message: "Login successful" });

  // Set authToken cookie (HttpOnly)
  response.cookies.set({
    name: "authToken",
    value: token,
    httpOnly: true,
    path: "/",
    maxAge: 60 * 60 * 24,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
  });

  // Set username cookie (client readable)
  response.cookies.set({
    name: "userName",
    value: user.name,
    httpOnly: false,
    path: "/",
    maxAge: 60 * 60 * 24,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
  });

  // ✅ Set userId cookie (client readable)
  response.cookies.set({
    name: "userId",
    value: user.id,
    httpOnly: false, // client can read it
    path: "/",
    maxAge: 60 * 60 * 24,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
  });

  return response;
}
