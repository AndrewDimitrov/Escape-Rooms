"use client";
import { useState } from "react";
import SkeletonOnboarding from "../components/skeletons/OnboardingSkeleton";

export default function TestingPage() {
  const [loading, setLoading] = useState(false);

  const runBackfill = async () => {
    setLoading(true);
    const res = await fetch("/api/addDailyStat", {
      // fixed name here
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        projectId: "68987ba0f50b1af77ae36661",
        daysBack: 7,
      }),
    });

    const data = await res.json();
    setLoading(false);

    alert(data.success ? "✅ Backfill complete!" : `❌ Error: ${data.error}`);
  };

  return (
    <div style={{ padding: 20 }}>
      <SkeletonOnboarding />

      <h1>Testing Tools</h1>
      <button onClick={runBackfill} disabled={loading}>
        {loading ? "Processing..." : "Backfill Last 7 Days with Test Data"}
      </button>
    </div>
  );
}
