// Konfigurasi jam operasional studio.
// Ubah di sini kalau mau menambah/mengurangi slot jam.
export const OPEN_HOUR = 9; // jam buka (24h format)
export const CLOSE_HOUR = 17; // jam terakhir booking dimulai (17 = slot terakhir 17:00)

// Menghasilkan daftar slot jam, misal ["09:00","10:00",...,"17:00"]
export function getAllTimeSlots() {
  const slots = [];
  for (let h = OPEN_HOUR; h <= CLOSE_HOUR; h++) {
    slots.push(`${String(h).padStart(2, "0")}:00`);
  }
  return slots;
}

// Format tanggal Date -> "YYYY-MM-DD" (berdasarkan waktu lokal, bukan UTC)
export function toDateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

// Cek apakah kombinasi tanggal+jam sudah lewat dibanding waktu sekarang
export function isPastSlot(dateKey, timeSlot) {
  const now = new Date();
  const [year, month, day] = dateKey.split("-").map(Number);
  const [hour, minute] = timeSlot.split(":").map(Number);
  const slotDateTime = new Date(year, month - 1, day, hour, minute);
  return slotDateTime.getTime() < now.getTime();
}

// Cek apakah dateKey adalah hari yang sudah lewat (sebelum hari ini)
export function isPastDate(dateKey) {
  const todayKey = toDateKey(new Date());
  return dateKey < todayKey;
}
