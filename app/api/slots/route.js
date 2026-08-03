import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAllTimeSlots, isPastSlot, isPastDate } from "@/lib/schedule";

// GET /api/slots?date=YYYY-MM-DD
// Mengembalikan semua slot jam pada tanggal tsb beserta statusnya:
// available | booked | past | blocked
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const date = searchParams.get("date");

  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json({ error: "Parameter 'date' wajib diisi (format YYYY-MM-DD)" }, { status: 400 });
  }

  const allSlots = getAllTimeSlots();

  // Cek apakah tanggal ini di-block admin
  const blocked = await prisma.blockedDate.findUnique({ where: { date } });

  // Ambil booking aktif (bukan cancelled) pada tanggal ini
  const existingBookings = await prisma.booking.findMany({
    where: { date, status: { not: "cancelled" } },
    select: { time: true },
  });
  const bookedTimes = new Set(existingBookings.map((b) => b.time));

  const dateIsPast = isPastDate(date);

  const slots = allSlots.map((time) => {
    let status = "available";
    if (blocked) {
      status = "blocked";
    } else if (dateIsPast || isPastSlot(date, time)) {
      status = "past";
    } else if (bookedTimes.has(time)) {
      status = "booked";
    }
    return { time, status };
  });

  return NextResponse.json({
    date,
    blocked: !!blocked,
    blockedReason: blocked?.reason || null,
    slots,
  });
}
