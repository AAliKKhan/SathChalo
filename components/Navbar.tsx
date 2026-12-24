"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { actions, useAppState } from "@/lib/store";
import { LogoIcon } from "@/components/icons";

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function Navbar() {
  const { state, hydrated } = useAppState();
  const pathname = usePathname();
  const router = useRouter();

  const session = hydrated ? state?.session ?? null : null;
  const user = session && state ? state.users.find((u) => u.id === session.userId) ?? null : null;

  const links =
    session?.role === "driver"
      ? [
          { href: "/driver/dashboard", label: "Dashboard" },
          { href: "/driver/rides/new", label: "Publish ride" },
        ]
      : session?.role === "passenger"
        ? [
            { href: "/search", label: "Find a ride" },
            { href: "/bookings", label: "My bookings" },
          ]
        : [];

  const isActive = (href: string) =>
    pathname === href ||
    (href === "/search" && pathname.startsWith("/rides/")) ||
    (href === "/driver/dashboard" && pathname.startsWith("/driver/dashboard"));

  function handleSignOut() {
    actions.logout();
    router.push("/login");
  }

  return (
    <header className="nav">
      <div className="container nav-inner">
        <Link href="/" className="brand" aria-label="SathChalo home">
          <span className="brand-mark">
            <LogoIcon />
          </span>
          <span className="brand-text">
            <span className="brand-name">SathChalo</span>
            <span className="brand-tag">Karachi carpooling</span>
          </span>
        </Link>

        {user && links.length > 0 ? (
          <nav className="nav-links" aria-label="Main">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`nav-link${isActive(link.href) ? " active" : ""}`}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        ) : null}

        <div className="nav-right">
          {user ? (
            <>
              <span className="nav-user" title={`${user.name} · ${user.role}`}>
                <span className="avatar">{initials(user.name)}</span>
                <span className="nav-user-meta">
                  <span className="nav-user-name">{user.name}</span>
                  <span className="nav-user-role">{user.role}</span>
                </span>
              </span>
              <button type="button" className="btn btn-ghost btn-sm" onClick={handleSignOut}>
                Sign out
              </button>
            </>
          ) : (
            <Link href="/login" className="btn btn-primary btn-sm">
              Sign in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
