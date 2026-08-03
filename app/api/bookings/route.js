import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isPastSlot, isPastDate, getAllTimeSlots } from "@/lib/schedule";

// POST /api/bookings
// Body: { date, time, name, phone, note }
export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Body tidak valid" }, { status: 400 });
  }

  const { date, time, name, phone, note } = body || {};

  // Validasi dasar
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json({ error: "Tanggal tidak valid" }, { status: 400 });
  }
  if (!time || !getAllTimeSlots().includes(time)) {
    return NextResponse.json({ error: "Jam tidak valid" }, { status: 400 });
  }
  if (!name || typeof name !== "string" || name.trim().length < 2) {
    return NextResponse.json({ error: "Nama wajib diisi" }, { status: 400 });
  }
  if (!phone || typeof phone !== "string" || phone.trim().length < 6) {
    return NextResponse.json({ error: "Nomor WA/kontak wajib diisi" }, { status: 400 });
  }

  // Tolak tanggal/jam yang sudah lewat
  if (isPastDate(date) || isPastSlot(date, time)) {
    return NextResponse.json({ error: "Tanggal/jam ini sudah lewat, silakan pilih jadwal lain" }, { status: 400 });
  }

  // Tolak kalau tanggal di-block admin
  const blocked = await prisma.blockedDate.findUnique({ where: { date } });
  if (blocked) {
    return NextResponse.json({ error: "Studio tutup pada tanggal ini" }, { status: 400 });
  }

  try {
    const booking = await prisma.booking.create({
      data: {
        date,
        time,
        name: name.trim(),
        phone: phone.trim(),
        note: note?.trim() || null,
        status: "pending",
      },
    });
    return NextResponse.json({ success: true, booking }, { status: 201 });
  } catch (err) {
    // Kemungkinan besar unique constraint (slot sudah dibooking orang lain duluan)
    if (err.code === "P2002") {
      return NextResponse.json({ error: "Slot ini baru saja dibooking orang lain, silakan pilih slot lain" }, { status: 409 });
    }
    console.error(err);
    return NextResponse.json({ error: "Gagal membuat booking, coba lagi" }, { status: 500 });
  }
}
