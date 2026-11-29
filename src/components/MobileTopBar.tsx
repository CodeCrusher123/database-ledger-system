import type { ReactNode } from "react";
import { MobileMenuButton } from "./MobileMenuButton";
import "../styles/Layout.css";

export type PageHeaderProps = {
  title: string;
  subtitle: string;
  children?: ReactNode;
};

export function PageHeader({ title, subtitle, children }: PageHeaderProps) {
  return (
    <div className="page-header">
      <div>
        <h2 id={`${title.toLocaleLowerCase()}-title`} className="page-title">
          {title}
        </h2>
        <p className="page-subtitle">{subtitle}</p>
      </div>
      <div className="page-header-actions">{children}</div>
      <MobileMenuButton />
    </div>
  );
}
