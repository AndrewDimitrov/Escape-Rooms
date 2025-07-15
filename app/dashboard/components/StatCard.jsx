"use client";

export default function StatCard({ title, value, change }) {
  return (
    <div className="bg-[#1A1A1B] rounded-lg p-6">
      <h3 className="text-gray-400 text-sm font-medium">{title}</h3>
      <div className="mt-2 flex items-baseline">
        <p className="text-2xl font-semibold text-white">{value}</p>
        {change && (
          <span className="ml-2 text-sm font-medium text-green-500">
            {change}
          </span>
        )}
      </div>
    </div>
  );
}
