"use client";

import { useState } from "react";
import { toDateKey } from "@/lib/schedule";

const MONTH_NAMES = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];
const DAY_NAMES = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

export default function Calendar({ selectedDate, onSelectDate }) {
  const today = new Date();
  const todayKey = toDateKey(today);
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth()); // 0-11

  const firstDayOfMonth = new Date(viewYear, viewMonth, 1);
  const startWeekday = firstDayOfMonth.getDay(); // 0 = Minggu
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const cells = [];
  for (let i = 0; i < startWeekday; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  function goPrevMonth() {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  }

  function goNextMonth() {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  }

  // Cegah mundur ke bulan sebelum bulan berjalan
  const isPrevDisabled = viewYear === today.getFullYear() && viewMonth === today.getMonth();

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-pink-100 p-4">
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={goPrevMonth}
          disabled={isPrevDisabled}
          className="w-8 h-8 flex items-center justify-center rounded-full text-pink-600 hover:bg-pink-50 disabled:opacity-30 disabled:hover:bg-transparent"
        >
          ‹
        </button>
        <span className="font-semibold text-gray-800">
          {MONTH_NAMES[viewMonth]} {viewYear}
        </span>
        <button
          onClick={goNextMonth}
          className="w-8 h-8 flex items-center justify-center rounded-full text-pink-600 hover:bg-pink-50"
        >
          ›
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 mb-2">
        {DAY_NAMES.map((d) => (
          <div key={d} className="text-center text-xs font-medium text-gray-400">
            {d}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {cells.map((day, idx) => {
          if (day === null) return <div key={`empty-${idx}`} />;

          const dateObj = new Date(viewYear, viewMonth, day);
          const dateKey = toDateKey(dateObj);
          const isPast = dateKey < todayKey;
          const isToday = dateKey === todayKey;
          const isSelected = dateKey === selectedDate;

          return (
            <button
              key={dateKey}
              disabled={isPast}
              onClick={() => onSelectDate(dateKey)}
              className={[
                "h-9 rounded-lg text-sm flex items-center justify-center transition",
                isPast
                  ? "text-gray-300 cursor-not-allowed"
                  : "text-gray-700 hover:bg-pink-100 cursor-pointer",
                isSelected ? "bg-pink-600 text-white hover:bg-pink-600" : "",
                isToday && !isSelected ? "ring-1 ring-pink-400" : "",
              ].join(" ")}
            >
              {day}
            </button>
          );
        })}
      </div>
    </div>
  );
}
