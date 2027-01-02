import type { User } from "@supabase/supabase-js";

export function getUserProfileDisplay(user?: User | null) {
  const customName = user?.user_metadata?.full_name?.trim();
  const email = user?.email ?? "";

  // 1. Display Name: Custom name -> email prefix -> "Ledger User"
  const displayName =
    customName || (email ? email.split("@")[0] : "Ledger User");

  // 2. Initials: From custom name -> from email -> "?"
  let initials = "?";
  if (customName) {
    const words = customName.split(/\s+/).filter(Boolean);
    initials =
      words.length >= 2
        ? (words[0][0] + words[1][0]).toUpperCase()
        : words[0].slice(0, 2).toUpperCase();
  } else if (email) {
    const parts = email
      .split("@")[0]
      .split(/[._-]+/)
      .filter(Boolean);
    initials =
      parts.length >= 2
        ? (parts[0][0] + parts[1][0]).toUpperCase()
        : (parts[0]?.slice(0, 2) ?? "?").toUpperCase();
  }

  return { displayName, initials, email };
}
