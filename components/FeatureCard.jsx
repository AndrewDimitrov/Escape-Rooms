export default function FeatureCard({ title, description, icon }) {
  return (
    <div className="p-6 bg-[#2A2A2B] rounded-lg">
      <div className="text-blue-500 mb-4">{icon}</div>
      <h3 className="text-xl font-semibold text-white mb-2">{title}</h3>
      <p className="text-gray-400">{description}</p>
    </div>
  );
}
