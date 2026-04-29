import { BriefcaseBusiness, LayoutGrid, Users } from "lucide-react";
import type { PropsWithChildren } from "react";
import { NavLink } from "react-router-dom";

const navigation_items = [
  { to: "/", label: "Dashboard", icon: LayoutGrid },
  { to: "/candidates", label: "Candidates", icon: Users },
  { to: "/applications", label: "Applications", icon: BriefcaseBusiness }
] as const;

export function AppLayout({ children }: PropsWithChildren): JSX.Element {
  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <header className="app-header">
        <div>
          <p className="app-eyebrow">Internal recruiting</p>
          <h1 className="app-title">Candidate Tracker</h1>
        </div>
        <nav className="app-nav" aria-label="Primary navigation">
          {navigation_items.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) =>
                  isActive ? "nav-link nav-link-active" : "nav-link"
                }
              >
                <Icon size={16} aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </header>
      <main id="main-content" className="app-main">
        {children}
      </main>
    </div>
  );
}
