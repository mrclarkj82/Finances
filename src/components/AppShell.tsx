"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";

import { useAuth } from "@/context/AuthContext";

const navItems = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/plan-preview", label: "Plan Preview" },
  { href: "/accounts", label: "Accounts" },
  { href: "/transactions", label: "Transactions" },
  { href: "/recurring", label: "Recurring" },
  { href: "/net-worth", label: "Net Worth" },
  { href: "/settings", label: "Settings" },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { user, logout, error } = useAuth();
  const [isSigningOut, setIsSigningOut] = useState(false);

  const handleLogout = async () => {
    setIsSigningOut(true);
    await logout();
    setIsSigningOut(false);
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link className="brand" href="/dashboard" aria-label="Finances dashboard">
          <span className="brand-mark" aria-hidden="true">
            F
          </span>
          <span>Finances</span>
        </Link>

        <nav className="nav-list" aria-label="Main navigation">
          {navItems.map((item) => {
            const isActive = pathname === item.href;

            return (
              <Link
                aria-current={isActive ? "page" : undefined}
                className={isActive ? "nav-link active" : "nav-link"}
                href={item.href}
                key={item.href}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>

      <div className="app-main">
        <header className="topbar">
          <div className="user-chip">
            <span className="user-dot" aria-hidden="true" />
            <span>{user?.email}</span>
          </div>
          <button className="secondary-button" disabled={isSigningOut} onClick={handleLogout}>
            {isSigningOut ? "Signing out..." : "Logout"}
          </button>
        </header>

        {error ? <div className="app-alert">{error}</div> : null}

        <main className="content">{children}</main>
      </div>
    </div>
  );
}
