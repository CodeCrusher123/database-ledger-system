import { Menu } from "lucide-react";
import { useThemeStore } from "../store/ThemeStore";

export function MobileMenuButton() {
  const isMenuOpen = useThemeStore((s) => s.isMenuOpen);
  const toggleMenu = useThemeStore((s) => s.toggleMenu);
  return (
    <button
      type="button"
      aria-label={`${isMenuOpen ? "Close Menu" : "Open Menu"}`}
      aria-expanded={isMenuOpen}
      className="menu-button"
      onClick={toggleMenu}
    >
      <Menu size={15} strokeWidth={2} aria-hidden="true" />
    </button>
  );
}
