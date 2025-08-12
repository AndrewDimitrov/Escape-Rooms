"use client";

export default function TimeRangeSelector({ activeRange, onChange }) {
  const ranges = [
    { id: "week", label: "Week" },
    { id: "month", label: "Month" },
    { id: "year", label: "Year" },
  ];

  return (
    <div className="inline-flex bg-gray-900/50 rounded-lg p-[6px] border-[1px] border-gray-500">
      {ranges.map((range) => (
        <button
          key={range.id}
          onClick={() => onChange(range.id)}
          className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
            activeRange === range.id
              ? "bg-white text-gray-900 shadow-sm"
              : "text-white hover:text-gray-200 cursor-pointer"
          }`}
        >
          {range.label}
        </button>
      ))}
    </div>
  );
}
