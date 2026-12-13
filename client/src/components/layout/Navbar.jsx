import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Compass, Menu, Moon, Sun, X } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';

const navLinks = [
  { to: '/', label: 'Home', end: true },
  { to: '/results', label: 'Explore Stays & Travel' },
  { to: '/itinerary', label: 'Itinerary' },
  { to: '/my-trips', label: 'My Trips' },
];

export function Navbar() {
  const { isDark, toggleTheme } = useTheme();
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const visibleLinks = isAdmin
    ? [...navLinks, { to: '/admin', label: 'Admin' }]
    : navLinks;

  return (
    <header className="sticky top-0 z-40 border-b border-sand-200/80 bg-sand-50/90 backdrop-blur-md dark:border-obsidian-800 dark:bg-obsidian-950/90">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-terracotta-600 focus:px-3 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      <nav
        aria-label="Primary navigation"
        className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6"
      >
        <Link
          to="/"
          className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-ink-900 dark:text-sand-100"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-terracotta-600 text-white shadow-sm dark:bg-terracotta-500 dark:text-obsidian-950">
            <Compass className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="font-display text-xl">TripMate</span>
        </Link>

        {/* Desktop Links */}
        <div className="hidden items-center gap-1 md:flex">
          {visibleLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `rounded-xl px-3.5 py-2 text-sm font-medium transition ${
                  isActive
                    ? 'bg-sand-200/80 text-ink-900 dark:bg-obsidian-800 dark:text-sand-100'
                    : 'text-ink-700 hover:bg-sand-100 dark:text-sand-300 dark:hover:bg-obsidian-900'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-sand-200 bg-white text-ink-700 transition hover:bg-sand-100 dark:border-obsidian-800 dark:bg-obsidian-900 dark:text-sand-200 dark:hover:bg-obsidian-800"
          >
            {isDark ? (
              <Sun className="h-4 w-4 text-saffron-400" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          {isAuthenticated ? (
            <div className="hidden items-center gap-2 md:flex">
              <Link
                to="/profile"
                className="rounded-xl border border-sand-200 bg-white px-3.5 py-2 text-sm font-semibold text-ink-900 transition hover:bg-sand-100 dark:border-obsidian-800 dark:bg-obsidian-900 dark:text-sand-100"
              >
                {user?.name?.split(' ')[0] || 'Profile'}
              </Link>
              <button
                type="button"
                onClick={logout}
                className="rounded-xl px-3 py-2 text-sm font-medium text-ink-700 hover:bg-sand-100 dark:text-sand-300 dark:hover:bg-obsidian-900"
              >
                Sign out
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="hidden rounded-xl bg-terracotta-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-terracotta-700 md:inline-flex dark:bg-terracotta-500 dark:text-obsidian-950 dark:hover:bg-terracotta-600 dark:hover:text-white"
            >
              Sign in
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-sand-200 bg-white text-ink-900 md:hidden dark:border-obsidian-800 dark:bg-obsidian-900 dark:text-sand-100"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {mobileOpen ? (
        <div
          id="mobile-nav-drawer"
          className="border-t border-sand-200 bg-sand-50 px-4 pb-4 pt-3 md:hidden dark:border-obsidian-800 dark:bg-obsidian-950"
        >
          <div className="flex flex-col gap-1">
            {visibleLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                    isActive
                      ? 'bg-sand-200 text-ink-900 dark:bg-obsidian-800 dark:text-sand-100'
                      : 'text-ink-700 hover:bg-sand-100 dark:text-sand-300 dark:hover:bg-obsidian-900'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="mt-2 border-t border-sand-200 pt-2 dark:border-obsidian-800">
              {isAuthenticated ? (
                <div className="space-y-1">
                  <Link
                    to="/profile"
                    onClick={() => setMobileOpen(false)}
                    className="block w-full rounded-xl px-3.5 py-2.5 text-sm font-semibold text-ink-900 hover:bg-sand-100 dark:text-sand-100 dark:hover:bg-obsidian-900"
                  >
                    Profile ({user?.name?.split(' ')[0] || 'Account'})
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      setMobileOpen(false);
                    }}
                    className="w-full rounded-xl px-3.5 py-2.5 text-left text-sm font-medium text-terracotta-700 dark:text-terracotta-500"
                  >
                    Sign out
                  </button>
                </div>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="block w-full rounded-xl bg-terracotta-600 px-4 py-2.5 text-center text-sm font-semibold text-white dark:bg-terracotta-500 dark:text-obsidian-950"
                >
                  Sign in / Register
                </Link>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
