"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function LogoutButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    setLoading(true);
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={loading}
      className="cursor-pointer rounded-xl px-3 py-2 text-sm font-medium text-[#6E6256] transition-colors hover:bg-[#EFE7DA] hover:text-[#2B241D] disabled:opacity-50"
    >
      {loading ? "..." : "Salir"}
    </button>
  );
}
