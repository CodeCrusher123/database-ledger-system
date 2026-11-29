import { useEffect } from "react";
import { useThemeStore } from "../store/ThemeStore";
import { useAuthStore } from "../store/AuthStore";
import { Sun, Moon, LogOut } from "lucide-react";
import "../styles/MobileMenu.css";

export function MobileMenu() {
  const signOut = useAuthStore((s) => s.signOut);
  const isMenuOpen = useThemeStore((s) => s.isMenuOpen);
  const setIsMenuOpen = useThemeStore((s) => s.setIsMenuOpen);
  const theme = useThemeStore((s) => s.theme);
  const toggleTheme = useThemeStore((s) => s.toggleTheme);

  // Lock body scrolling while the menu is open
  useEffect(() => {
    if (!isMenuOpen) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [isMenuOpen]);

  return (
    <>
      {/* Dimmed Backdrop - Handles click outside */}
      <div
        className={`mobile-menu-backdrop ${isMenuOpen ? "is-open" : ""}`}
        onClick={() => setIsMenuOpen(false)}
        aria-hidden={!isMenuOpen}
      />

      {/* Sliding Menu Panel */}
      <aside
        className={`mobile-menu-panel ${isMenuOpen ? "is-open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label="Mobile Menu"
      >
        {/* Empty header matching top bar spacing so the inside-button lines up */}
        <div className="mobile-menu-header">
          {/* Your close button goes here if rendered inside the drawer */}
        </div>

        <div className="mobile-menu-content">
          <div className="mobile-menu-group">
            <button
              type="button"
              className="mobile-menu-item"
              onClick={toggleTheme}
            >
              <span>Theme</span>
              <div className="mobile-menu-item-action">
                {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
                <span>{theme === "dark" ? "Dark" : "Light"}</span>
              </div>
            </button>
          </div>

          {signOut && (
            <div className="mobile-menu-footer">
              <button
                type="button"
                className="mobile-menu-item mobile-menu-signout"
                onClick={() => {
                  setIsMenuOpen(false);
                  signOut();
                }}
              >
                <LogOut size={18} />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
