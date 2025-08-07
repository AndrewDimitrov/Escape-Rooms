export default function StatBox({ title, value, isLoading }) {
  return (
    <div className="bg-[#2A2A2B] rounded-lg p-4">
      <h3 className="text-sm font-medium text-gray-400 mb-2">{title}</h3>
      <p className="text-2xl font-semibold text-white">
        {isLoading ? (
          <div className="h-8 w-16 bg-gray-700 animate-pulse rounded" />
        ) : (
          value
        )}
      </p>
    </div>
  );
}
