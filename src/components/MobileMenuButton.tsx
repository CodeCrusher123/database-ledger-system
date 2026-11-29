import { Menu } from "lucide-react";

export function MobileMenuButton() {
  return (
    <button type="button" aria-label="Open Menu" className="menu-button">
      <Menu size={15} strokeWidth={2} aria-hidden="true" />
    </button>
  );
}
