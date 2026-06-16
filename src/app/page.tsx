"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/dashboard");
  }, [router]);

  return (
    <main className="full-page-status">
      <section className="status-panel" aria-live="polite">
        <div className="spinner" aria-hidden="true" />
        <p>Opening your dashboard...</p>
      </section>
    </main>
  );
}
