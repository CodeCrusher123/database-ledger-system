import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/AuthStore";
import { useThemeStore } from "../store/ThemeStore";
import { LogOut, Sun, Moon, User, ExternalLink } from "lucide-react";
import { GithubIcon } from "../icons/GitHubIcon";
import { LinkedinIcon } from "../icons/LinkedIn";
import "../styles/DesktopMenu.css";

export function HamburgerMenu() {
  const navigate = useNavigate();
  const signOut = useAuthStore((s) => s.signOut);
  const theme = useThemeStore((s) => s.theme);
  const toggleTheme = useThemeStore((s) => s.toggleTheme);

  async function handleSignOut() {
    await signOut();
    navigate("/signin");
  }

  return (
    <div className="hamburger-menu" aria-label="hamburger-menu">
      {/* Developer & Social Links */}
      <div className="desktop-menu-section">
        <span className="desktop-menu-section-label">Developer</span>

        <a
          href="https://portfolio-site-pi-two-23.vercel.app"
          target="_blank"
          rel="noopener noreferrer"
          className="desktop-menu-item"
        >
          <div className="desktop-menu-item-label">
            <User size={15} strokeWidth={2} />
            <span>About Developer</span>
          </div>
          <ExternalLink size={13} className="desktop-menu-link-icon" />
        </a>

        <a
          href="https://github.com/CodeCrusher123"
          target="_blank"
          rel="noopener noreferrer"
          className="desktop-menu-item"
        >
          <div className="desktop-menu-item-label">
            <GithubIcon size={15} />
            <span>GitHub</span>
          </div>
          <ExternalLink size={13} className="desktop-menu-link-icon" />
        </a>

        <a
          href="https://linkedin.com/in/placeholder"
          target="_blank"
          rel="noopener noreferrer"
          className="desktop-menu-item"
        >
          <div className="desktop-menu-item-label">
            <LinkedinIcon size={15} />
            <span>LinkedIn</span>
          </div>
          <ExternalLink size={13} className="desktop-menu-link-icon" />
        </a>
      </div>

      {/* Footer Buttons */}
      <div className="desktop-menu-btn-container">
        <button
          type="button"
          className="theme-toggler"
          onClick={toggleTheme}
          aria-label="Toggle theme"
        >
          {theme === "light" ? (
            <Moon size={15} strokeWidth={2} aria-hidden="true" />
          ) : (
            <Sun size={15} strokeWidth={2} aria-hidden="true" />
          )}
          <span>{theme === "light" ? "Dark Mode" : "Default Mode"}</span>
        </button>
        <button
          type="button"
          className="signout-button"
          onClick={handleSignOut}
        >
          <LogOut size={15} strokeWidth={2} aria-hidden="true" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );
}
