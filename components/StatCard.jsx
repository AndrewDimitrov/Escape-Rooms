export default function StatCard({ number, text }) {
  return (
    <div className="p-6 bg-[#1A1A1B] rounded-lg">
      <div className="text-4xl font-bold text-blue-500 mb-2">{number}</div>
      <p className="text-gray-400">{text}</p>
    </div>
  );
}
