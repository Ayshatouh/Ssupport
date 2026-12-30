import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  ExternalLink,
  Image as ImageIcon,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Menu,
  MessageSquare,
  Settings,
  UserRound,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useSite } from '../../context/SiteContext.jsx';
import SafeImage from '../SafeImage.jsx';

const NAV_GROUPS = [
  {
    label: 'Overview',
    items: [{ to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true }],
  },
  {
    label: 'Homepage',
    items: [
      { to: '/admin/slides', label: 'Sliding posters', icon: ImageIcon },
      { to: '/admin/campaign-info', label: 'Why vote for', icon: ListChecks },
      { to: '/admin/header', label: 'Header & branding', icon: UserRound },
    ],
  },
  {
    label: 'Community',
    items: [{ to: '/admin/comments', label: 'Comments', icon: MessageSquare }],
  },
  {
    label: 'Settings',
    items: [
      { to: '/admin/users', label: 'Users', icon: Users },
      { to: '/admin/settings', label: 'Website settings', icon: Settings },
    ],
  },
];

const ALL_ITEMS = NAV_GROUPS.flatMap((group) => group.items);

export default function AdminLayout() {
  const [open, setOpen] = useState(false);
  const { admin, logout } = useAuth();
  const { settings } = useSite();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setOpen(false);
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const current = [...ALL_ITEMS]
    .sort((a, b) => b.to.length - a.to.length)
    .find((item) => (item.end ? location.pathname === item.to : location.pathname.startsWith(item.to)));

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  const initials = (admin?.name || 'A')
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div className="min-h-screen bg-cream-100">
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[270px] flex-col bg-green-950 text-cream-50 shadow-2xl transition-transform duration-300 lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
        aria-label="Admin navigation"
      >
        <div className="flex items-center justify-between gap-3 border-b border-cream-50/10 px-5 py-5">
          <Link to="/admin" className="flex min-w-0 items-center gap-3" onClick={() => setOpen(false)}>
            <span className="h-11 w-11 shrink-0 overflow-hidden rounded-full bg-green-100 ring-2 ring-cream-50/15">
              <SafeImage
                src={settings.portraitUrl}
                alt={settings.candidateName}
                className="h-full w-full"
                imgClassName="h-full w-full object-cover object-top"
                fallbackLabel="IS"
              />
            </span>
            <span className="min-w-0">
              <span className="block truncate font-display text-lg font-bold leading-tight !text-cream-50">Shekarau 2027</span>
              <span className="mt-0.5 block text-[9px] font-semibold uppercase tracking-[0.16em] text-cream-300/65">
                Campaign Manager
              </span>
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close menu"
            className="grid h-9 w-9 place-items-center rounded-full border border-cream-50/15 text-cream-50 transition hover:bg-cream-50/10 lg:hidden"
          >
            <X size={17} aria-hidden="true" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-4 py-5" aria-label="Dashboard sections">
          {NAV_GROUPS.map((group) => (
            <div key={group.label} className="mb-6 last:mb-0">
              <p className="px-3 text-[9px] font-semibold uppercase tracking-[0.18em] text-cream-300/45">{group.label}</p>
              <ul className="mt-2 space-y-1">
                {group.items.map(({ to, label, icon: Icon, end }) => (
                  <li key={to}>
                    <NavLink
                      to={to}
                      end={end}
                      className={({ isActive }) =>
                        `flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition ${
                          isActive
                            ? 'bg-cream-50 text-green-950 shadow-[0_10px_24px_-16px_rgba(0,0,0,0.7)]'
                            : 'text-cream-100/70 hover:bg-cream-50/[0.06] hover:text-cream-50'
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <Icon size={16} aria-hidden="true" className={isActive ? 'text-accent' : ''} />
                          {label}
                        </>
                      )}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <div className="border-t border-cream-50/10 p-4">
          <div className="flex items-center gap-3 rounded-xl bg-cream-50/[0.05] px-3 py-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-cream-50/10 text-[11px] font-bold text-cream-50">
              {initials}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[12.5px] font-semibold text-cream-50">{admin?.name}</p>
              <p className="truncate text-[10.5px] text-cream-300/55">{admin?.username ? `@${admin.username}` : ''}</p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Sign out"
              title="Sign out"
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-cream-50/15 text-cream-100/75 transition hover:border-cream-50 hover:bg-cream-50 hover:text-green-950"
            >
              <LogOut size={15} aria-hidden="true" />
            </button>
          </div>
        </div>
      </aside>

      {open && (
        <button
          type="button"
          aria-label="Close navigation overlay"
          className="fixed inset-0 z-40 bg-green-950/55 backdrop-blur-sm lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      <div className="lg:pl-[270px]">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-green-900/10 bg-cream-50/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Open admin menu"
              className="grid h-10 w-10 place-items-center rounded-full border border-green-900/15 text-green-900 transition hover:bg-green-900 hover:text-cream-50 lg:hidden"
            >
              <Menu size={18} aria-hidden="true" />
            </button>
            <div className="hidden items-center gap-2 text-xs text-ink-muted sm:flex">
              <span>Admin dashboard</span>
              <span className="text-ink-muted/40" aria-hidden="true">/</span>
              <span className="font-semibold text-green-900">{current?.label || 'Dashboard'}</span>
            </div>
          </div>
          <Link
            to="/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-green-900/15 bg-white px-3.5 py-2 text-[11px] font-semibold text-green-900 transition hover:border-green-900 hover:bg-green-900 hover:text-cream-50"
          >
            View website
            <ExternalLink size={13} aria-hidden="true" />
          </Link>
        </header>

        <main className="px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
          <div className="mx-auto max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
