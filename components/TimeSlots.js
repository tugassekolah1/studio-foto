"use client";

const STATUS_LABEL = {
  available: "Tersedia",
  booked: "Sudah dibooking",
  past: "Sudah lewat",
  blocked: "Studio tutup",
};

export default function TimeSlots({ slots, selectedTime, onSelectTime, loading }) {
  if (loading) {
    return <p className="text-sm text-gray-400 text-center py-6">Memuat jadwal...</p>;
  }

  if (!slots || slots.length === 0) {
    return <p className="text-sm text-gray-400 text-center py-6">Pilih tanggal terlebih dahulu.</p>;
  }

  return (
    <div>
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
        {slots.map(({ time, status }) => {
          const isDisabled = status !== "available";
          const isSelected = time === selectedTime;
          return (
            <button
              key={time}
              disabled={isDisabled}
              onClick={() => onSelectTime(time)}
              title={STATUS_LABEL[status]}
              className={[
                "py-2 rounded-lg text-sm font-medium border transition",
                isDisabled
                  ? "bg-gray-50 text-gray-300 border-gray-100 cursor-not-allowed line-through"
                  : "border-pink-200 text-gray-700 hover:bg-pink-50 cursor-pointer",
                isSelected ? "bg-pink-600 text-white border-pink-600 hover:bg-pink-600" : "",
              ].join(" ")}
            >
              {time}
            </button>
          );
        })}
      </div>
      <div className="flex flex-wrap gap-3 mt-3 text-xs text-gray-400">
        <span>⬜ Tersedia</span>
        <span className="line-through">Sudah lewat / dibooking</span>
      </div>
    </div>
  );
}
