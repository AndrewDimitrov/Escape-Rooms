"use client";

export default function StatBox({ title, value }) {
  return (
    <div className="bg-[#2A2A2B] rounded-lg p-4">
      <h3 className="text-gray-400 text-sm font-medium">{title}</h3>
      <p className="mt-2 text-xl font-semibold text-white">{value}</p>
    </div>
  );
}
