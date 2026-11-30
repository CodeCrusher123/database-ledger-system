import { useEffect } from "react";
import { useThemeStore } from "../store/ThemeStore";
import { useAuthStore } from "../store/AuthStore";
import { GithubIcon } from "../icons/GitHubIcon";
import { LinkedinIcon } from "../icons/LinkedIn";
import { Sun, Moon, LogOut, X, ExternalLink, User } from "lucide-react";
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
      {/* Dimmed Backdrop */}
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
        {/* Top bar with inside close button */}
        <div className="mobile-menu-header">
          <button
            type="button"
            className="menu-button"
            onClick={() => setIsMenuOpen(false)}
            aria-label="Close Menu"
          >
            <X size={15} strokeWidth={2} />
          </button>
        </div>

        <div className="mobile-menu-content">
          <div className="mobile-menu-top">
            {/* App Branding */}
            <div className="mobile-menu-brand">
              <h2 className="mobile-menu-title">LedgerPulse</h2>
              <span className="mobile-menu-subtitle">
                Personal Finance Tracker
              </span>
            </div>

            {/* General Preferences */}
            <div className="mobile-menu-section">
              <span className="mobile-menu-section-label">Preferences</span>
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

            {/* Developer & Social Links */}
            <div className="mobile-menu-section">
              <span className="mobile-menu-section-label">Developer</span>

              {/* Portfolio / About Me */}
              <a
                href="https://portfolio-site-pi-two-23.vercel.app"
                target="_blank"
                rel="noopener noreferrer"
                className="mobile-menu-item"
                onClick={() => setIsMenuOpen(false)}
              >
                <div className="mobile-menu-item-label">
                  <User size={16} />
                  <span>About Developer</span>
                </div>
                <ExternalLink size={14} className="mobile-menu-link-icon" />
              </a>

              {/* GitHub */}
              <a
                href="https://github.com/CodeCrusher123"
                target="_blank"
                rel="noopener noreferrer"
                className="mobile-menu-item"
                onClick={() => setIsMenuOpen(false)}
              >
                <div className="mobile-menu-item-label">
                  <GithubIcon size={16} />
                  <span>GitHub</span>
                </div>
                <ExternalLink size={14} className="mobile-menu-link-icon" />
              </a>

              {/* LinkedIn */}
              <a
                href="https://linkedin.com/in/placeholder"
                target="_blank"
                rel="noopener noreferrer"
                className="mobile-menu-item"
                onClick={() => setIsMenuOpen(false)}
              >
                <div className="mobile-menu-item-label">
                  <LinkedinIcon size={16} />
                  <span>LinkedIn</span>
                </div>
                <ExternalLink size={14} className="mobile-menu-link-icon" />
              </a>
            </div>
          </div>

          {/* Footer with Sign Out */}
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
                <div className="mobile-menu-item-label">
                  <LogOut size={16} />
                  <span>Sign Out</span>
                </div>
              </button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
