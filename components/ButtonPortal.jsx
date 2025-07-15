"use client";

export default function ButtonPortal() {
  const handlePortal = async () => {
    try {
      const response = await fetch("/api/portal", {
        method: "POST",
      });
      const data = await response.json();

      if (data.url) {
        window.location.href = data.url;
      }
    } catch (error) {
      console.error("Error accessing portal:", error);
    }
  };

  return (
    <button
      onClick={handlePortal}
      className="px-3 py-1 text-sm font-medium text-white bg-[#2A2A2B] hover:bg-[#3A3A3B] rounded-md transition-colors"
    >
      Manage Subscription
    </button>
  );
}
