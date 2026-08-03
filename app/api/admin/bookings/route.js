import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/auth";

// GET /api/admin/bookings?date=YYYY-MM-DD (opsional filter)
export async function GET(request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const date = searchParams.get("date");

  const bookings = await prisma.booking.findMany({
    where: date ? { date } : {},
    orderBy: [{ date: "desc" }, { time: "asc" }],
  });

  return NextResponse.json({ bookings });
}

// PATCH /api/admin/bookings  Body: { id, status }
export async function PATCH(request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { id, status } = body || {};

  if (!id || !["pending", "confirmed", "cancelled"].includes(status)) {
    return NextResponse.json({ error: "Data tidak valid" }, { status: 400 });
  }

  try {
    const booking = await prisma.booking.update({
      where: { id },
      data: { status },
    });
    return NextResponse.json({ success: true, booking });
  } catch (err) {
    return NextResponse.json({ error: "Booking tidak ditemukan" }, { status: 404 });
  }
}

// DELETE /api/admin/bookings  Body: { id }
export async function DELETE(request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { id } = body || {};
  if (!id) {
    return NextResponse.json({ error: "id wajib diisi" }, { status: 400 });
  }

  try {
    await prisma.booking.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: "Booking tidak ditemukan" }, { status: 404 });
  }
}
