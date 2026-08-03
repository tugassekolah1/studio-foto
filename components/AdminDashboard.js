"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toDateKey } from "@/lib/schedule";

const STATUS_STYLE = {
  pending: "bg-yellow-50 text-yellow-700 border-yellow-200",
  confirmed: "bg-green-50 text-green-700 border-green-200",
  cancelled: "bg-gray-100 text-gray-400 border-gray-200",
};

export default function AdminDashboard() {
  const router = useRouter();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterDate, setFilterDate] = useState("");

  const [blockedDates, setBlockedDates] = useState([]);
  const [newBlockDate, setNewBlockDate] = useState(toDateKey(new Date()));
  const [newBlockReason, setNewBlockReason] = useState("");

  async function loadBookings(date) {
    setLoading(true);
    const url = date ? `/api/admin/bookings?date=${date}` : "/api/admin/bookings";
    const res = await fetch(url);
    if (res.status === 401) {
      router.push("/admin/login");
      return;
    }
    const data = await res.json();
    setBookings(data.bookings || []);
    setLoading(false);
  }

  async function loadBlockedDates() {
    const res = await fetch("/api/admin/blocked-dates");
    if (res.ok) {
      const data = await res.json();
      setBlockedDates(data.blockedDates || []);
    }
  }

  useEffect(() => {
    loadBookings();
    loadBlockedDates();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function updateStatus(id, status) {
    await fetch("/api/admin/bookings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    loadBookings(filterDate);
  }

  async function deleteBooking(id) {
    if (!confirm("Hapus booking ini?")) return;
    await fetch("/api/admin/bookings", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    loadBookings(filterDate);
  }

  async function addBlockedDate(e) {
    e.preventDefault();
    const res = await fetch("/api/admin/blocked-dates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date: newBlockDate, reason: newBlockReason }),
    });
    if (res.ok) {
      setNewBlockReason("");
      loadBlockedDates();
    } else {
      const data = await res.json();
      alert(data.error || "Gagal block tanggal");
    }
  }

  async function removeBlockedDate(id) {
    await fetch("/api/admin/blocked-dates", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    loadBlockedDates();
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
  }

  return (
    <main className="min-h-screen py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-xl font-bold text-gray-800">📋 Dashboard Admin</h1>
          <button onClick={handleLogout} className="text-xs text-gray-400 hover:text-pink-500">
            Logout
          </button>
        </div>

        {/* Blocked dates */}
        <section className="bg-white rounded-2xl shadow-sm border border-pink-100 p-5 mb-6">
          <h2 className="font-semibold text-gray-800 text-sm mb-3">🚫 Tutup Tanggal Tertentu</h2>
          <form onSubmit={addBlockedDate} className="flex flex-wrap gap-2 mb-4">
            <input
              type="date"
              value={newBlockDate}
              onChange={(e) => setNewBlockDate(e.target.value)}
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Alasan (opsional)"
              value={newBlockReason}
              onChange={(e) => setNewBlockReason(e.target.value)}
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm flex-1 min-w-[150px]"
            />
            <button type="submit" className="bg-pink-600 hover:bg-pink-700 text-white text-sm px-4 py-2 rounded-lg">
              Tutup
            </button>
          </form>
          <div className="flex flex-wrap gap-2">
            {blockedDates.length === 0 && <p className="text-xs text-gray-400">Belum ada tanggal yang ditutup.</p>}
            {blockedDates.map((b) => (
              <span key={b.id} className="flex items-center gap-2 text-xs bg-gray-50 border border-gray-200 rounded-full pl-3 pr-1 py-1">
                {b.date}{b.reason ? ` — ${b.reason}` : ""}
                <button
                  onClick={() => removeBlockedDate(b.id)}
                  className="w-5 h-5 rounded-full hover:bg-red-100 text-red-400 flex items-center justify-center"
                  title="Hapus"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </section>

        {/* Bookings */}
        <section className="bg-white rounded-2xl shadow-sm border border-pink-100 p-5">
          <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
            <h2 className="font-semibold text-gray-800 text-sm">📅 Daftar Booking</h2>
            <div className="flex gap-2 items-center">
              <input
                type="date"
                value={filterDate}
                onChange={(e) => {
                  setFilterDate(e.target.value);
                  loadBookings(e.target.value);
                }}
                className="border border-gray-200 rounded-lg px-2 py-1.5 text-xs"
              />
              {filterDate && (
                <button
                  onClick={() => { setFilterDate(""); loadBookings(""); }}
                  className="text-xs text-gray-400 hover:text-pink-500"
                >
                  Reset
                </button>
              )}
            </div>
          </div>

          {loading ? (
            <p className="text-sm text-gray-400 text-center py-6">Memuat...</p>
          ) : bookings.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-6">Belum ada booking.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-gray-400 border-b border-gray-100">
                    <th className="pb-2 pr-3">Tanggal</th>
                    <th className="pb-2 pr-3">Jam</th>
                    <th className="pb-2 pr-3">Nama</th>
                    <th className="pb-2 pr-3">WA</th>
                    <th className="pb-2 pr-3">Catatan</th>
                    <th className="pb-2 pr-3">Status</th>
                    <th className="pb-2">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((b) => (
                    <tr key={b.id} className="border-b border-gray-50">
                      <td className="py-2 pr-3 whitespace-nowrap">{b.date}</td>
                      <td className="py-2 pr-3 whitespace-nowrap">{b.time}</td>
                      <td className="py-2 pr-3">{b.name}</td>
                      <td className="py-2 pr-3 whitespace-nowrap">{b.phone}</td>
                      <td className="py-2 pr-3 text-gray-500 max-w-[160px] truncate" title={b.note || ""}>
                        {b.note || "-"}
                      </td>
                      <td className="py-2 pr-3">
                        <span className={`text-xs border rounded-full px-2 py-0.5 ${STATUS_STYLE[b.status]}`}>
                          {b.status}
                        </span>
                      </td>
                      <td className="py-2">
                        <div className="flex gap-1 flex-wrap">
                          {b.status !== "confirmed" && (
                            <button
                              onClick={() => updateStatus(b.id, "confirmed")}
                              className="text-xs text-green-600 hover:underline"
                            >
                              Konfirmasi
                            </button>
                          )}
                          {b.status !== "cancelled" && (
                            <button
                              onClick={() => updateStatus(b.id, "cancelled")}
                              className="text-xs text-gray-400 hover:underline"
                            >
                              Batalkan
                            </button>
                          )}
                          <button
                            onClick={() => deleteBooking(b.id)}
                            className="text-xs text-red-400 hover:underline"
                          >
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
