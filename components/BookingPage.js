"use client";

import { useEffect, useState } from "react";
import Calendar from "@/components/Calendar";
import TimeSlots from "@/components/TimeSlots";
import { toDateKey } from "@/lib/schedule";

export default function BookingPage() {
  const [selectedDate, setSelectedDate] = useState(toDateKey(new Date()));
  const [slots, setSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedTime, setSelectedTime] = useState(null);
  const [blockedInfo, setBlockedInfo] = useState(null);

  const [form, setForm] = useState({ name: "", phone: "", note: "" });
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState(null); // { type: 'success'|'error', text }

  useEffect(() => {
    if (!selectedDate) return;
    setLoadingSlots(true);
    setSelectedTime(null);
    setMessage(null);
    fetch(`/api/slots?date=${selectedDate}`)
      .then((res) => res.json())
      .then((data) => {
        setSlots(data.slots || []);
        setBlockedInfo(data.blocked ? data.blockedReason || "Studio tutup pada tanggal ini" : null);
      })
      .catch(() => setMessage({ type: "error", text: "Gagal memuat jadwal" }))
      .finally(() => setLoadingSlots(false));
  }, [selectedDate]);

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage(null);

    if (!selectedTime) {
      setMessage({ type: "error", text: "Pilih jam terlebih dahulu" });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date: selectedDate,
          time: selectedTime,
          ...form,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setMessage({ type: "error", text: data.error || "Gagal membuat booking" });
      } else {
        setMessage({
          type: "success",
          text: `Booking berhasil! ${selectedDate} jam ${selectedTime}. Kami akan menghubungi Anda via WA untuk konfirmasi.`,
        });
        setForm({ name: "", phone: "", note: "" });
        setSelectedTime(null);
        // Refresh slot supaya yang baru dibooking langsung ke-disable
        const refreshed = await fetch(`/api/slots?date=${selectedDate}`).then((r) => r.json());
        setSlots(refreshed.slots || []);
      }
    } catch {
      setMessage({ type: "error", text: "Terjadi kesalahan jaringan, coba lagi" });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen py-10 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-800">📸 Booking Studio Foto</h1>
          <p className="text-gray-500 text-sm mt-1">Pilih tanggal dan jam yang tersedia untuk sesi foto Anda</p>
        </div>

        <div className="grid sm:grid-cols-2 gap-4 mb-6">
          <Calendar selectedDate={selectedDate} onSelectDate={setSelectedDate} />

          <div className="bg-white rounded-2xl shadow-sm border border-pink-100 p-4">
            <h2 className="font-semibold text-gray-800 mb-3 text-sm">
              Jam tersedia — {selectedDate}
            </h2>
            {blockedInfo ? (
              <p className="text-sm text-red-500 py-6 text-center">🚫 {blockedInfo}</p>
            ) : (
              <TimeSlots
                slots={slots}
                selectedTime={selectedTime}
                onSelectTime={setSelectedTime}
                loading={loadingSlots}
              />
            )}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-pink-100 p-5 space-y-4">
          <h2 className="font-semibold text-gray-800 text-sm">Data Pemesan</h2>

          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Nama Lengkap</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-300"
              placeholder="Contoh: Siti Aminah"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Nomor WhatsApp</label>
            <input
              type="tel"
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-300"
              placeholder="08xxxxxxxxxx"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Catatan (opsional)</label>
            <textarea
              value={form.note}
              onChange={(e) => setForm({ ...form, note: e.target.value })}
              rows={2}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-300"
              placeholder="Contoh: paket foto keluarga, 4 orang"
            />
          </div>

          {selectedTime && (
            <p className="text-xs text-pink-600 bg-pink-50 rounded-lg px-3 py-2">
              Jadwal dipilih: <strong>{selectedDate} — {selectedTime}</strong>
            </p>
          )}

          {message && (
            <p className={`text-xs rounded-lg px-3 py-2 ${message.type === "success" ? "text-green-700 bg-green-50" : "text-red-600 bg-red-50"}`}>
              {message.text}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting || !selectedTime}
            className="w-full bg-pink-600 hover:bg-pink-700 disabled:bg-gray-300 text-white font-medium rounded-lg py-2.5 text-sm transition"
          >
            {submitting ? "Mengirim..." : "Booking Sekarang"}
          </button>
        </form>

        <p className="text-center text-xs text-gray-400 mt-6">
          <a href="/admin/login" className="hover:text-pink-500">Admin Login</a>
        </p>
      </div>
    </main>
  );
}
