import { Menu, X } from "lucide-react";
import { useThemeStore } from "../store/ThemeStore";
import "../styles/MobileMenu.css";

export function MobileMenuButton() {
  const isMenuOpen = useThemeStore((s) => s.isMenuOpen);
  const toggleMenu = useThemeStore((s) => s.toggleMenu);

  return (
    <button
      type="button"
      aria-label={`${isMenuOpen ? "Close Menu" : "Open Menu"}`}
      aria-expanded={isMenuOpen}
      className={`menu-button ${isMenuOpen ? "is-open" : ""}`}
      onClick={toggleMenu}
    >
      {isMenuOpen ? (
        <X size={15} strokeWidth={2} aria-hidden="true" className="menu-icon" />
      ) : (
        <Menu
          size={15}
          strokeWidth={2}
          aria-hidden="true"
          className="menu-icon"
        />
      )}
    </button>
  );
}
