"use client";
export default function LogoutButton() {
  return (
    <button
      onClick={async () => {
        await fetch("/api/admin/logout", { method: "POST" });
        location.href = "/admin/belepes";
      }}
    >
      Kilépés
    </button>
  );
}
