import { useThemeStore } from "../store/ThemeStore";
import { Sun, Moon } from "lucide-react";

export function ThemeToggle({ className = "" }) {
  const theme = useThemeStore((s) => s.theme);
  const toggleTheme = useThemeStore((s) => s.toggleTheme);

  return (
    <button
      type="button"
      className={`toggle-theme ${className}`}
      onClick={toggleTheme}
      aria-label="Toggle theme"
    >
      <span>{theme === "dark" ? "Default" : "Dark"}</span>
      {theme === "dark" ? (
        <Sun size={18} strokeWidth={2} aria-hidden="true" />
      ) : (
        <Moon size={18} strokeWidth={2} aria-hidden="true" />
      )}
    </button>
  );
}
