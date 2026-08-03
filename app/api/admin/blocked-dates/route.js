import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/auth";

// GET /api/admin/blocked-dates
export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const blockedDates = await prisma.blockedDate.findMany({ orderBy: { date: "asc" } });
  return NextResponse.json({ blockedDates });
}

// POST /api/admin/blocked-dates  Body: { date, reason }
export async function POST(request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { date, reason } = await request.json();
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json({ error: "Tanggal tidak valid" }, { status: 400 });
  }

  try {
    const blockedDate = await prisma.blockedDate.create({
      data: { date, reason: reason?.trim() || null },
    });
    return NextResponse.json({ success: true, blockedDate }, { status: 201 });
  } catch (err) {
    if (err.code === "P2002") {
      return NextResponse.json({ error: "Tanggal ini sudah di-block" }, { status: 409 });
    }
    return NextResponse.json({ error: "Gagal block tanggal" }, { status: 500 });
  }
}

// DELETE /api/admin/blocked-dates  Body: { id }
export async function DELETE(request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await request.json();
  if (!id) {
    return NextResponse.json({ error: "id wajib diisi" }, { status: 400 });
  }
  try {
    await prisma.blockedDate.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: "Tidak ditemukan" }, { status: 404 });
  }
}
