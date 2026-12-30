import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { Loader2, RotateCw } from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { SiteProvider, useSite } from './context/SiteContext.jsx';
import PublicLayout from './components/PublicLayout.jsx';
import AdminLayout from './components/admin/AdminLayout.jsx';
import Home from './pages/Home.jsx';
import NotFound from './pages/NotFound.jsx';
import AdminLogin from './pages/admin/AdminLogin.jsx';
import Dashboard from './pages/admin/Dashboard.jsx';
import SlidesAdmin from './pages/admin/SlidesAdmin.jsx';
import CampaignInfoAdmin from './pages/admin/CampaignInfoAdmin.jsx';
import HeaderAdmin from './pages/admin/HeaderAdmin.jsx';
import CommentsAdmin from './pages/admin/CommentsAdmin.jsx';
import SettingsAdmin from './pages/admin/SettingsAdmin.jsx';
import UsersAdmin from './pages/admin/UsersAdmin.jsx';

function BootScreen({ error, onRetry }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-cream-50 px-6">
      <div className="flex max-w-md flex-col items-center text-center">
        <span className="relative grid h-16 w-16 place-items-center rounded-full bg-green-950 font-display text-2xl font-bold text-cream-50">
          IS
          {!error && <span className="absolute inset-0 animate-ping rounded-full border border-green-900/25" aria-hidden="true" />}
        </span>
        <p className="mt-6 font-display text-2xl font-bold text-green-950">Malam Ibrahim Shekarau</p>
        <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-muted">Kano Central · 2027</p>
        {error ? (
          <>
            <p className="mt-7 text-sm leading-7 text-ink-soft" role="alert">
              {error}
            </p>
            <button type="button" className="btn-primary mt-6" onClick={onRetry}>
              <RotateCw size={15} aria-hidden="true" />
              Try again
            </button>
          </>
        ) : (
          <p className="mt-7 inline-flex items-center gap-2 text-sm text-ink-muted" role="status">
            <Loader2 size={16} className="animate-spin text-green-700" aria-hidden="true" />
            Loading the campaign website…
          </p>
        )}
      </div>
    </div>
  );
}

function ProtectedRoute() {
  const { admin, checking } = useAuth();
  const location = useLocation();

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream-100 px-6">
        <p className="inline-flex items-center gap-2.5 text-sm text-ink-muted" role="status">
          <Loader2 size={18} className="animate-spin text-green-700" aria-hidden="true" />
          Checking your session…
        </p>
      </div>
    );
  }
  if (!admin) return <Navigate to="/admin/login" replace state={{ from: location }} />;
  return <Outlet />;
}

function AppRoutes() {
  const { settings, loading, error, reload } = useSite();

  if (loading && !settings) return <BootScreen />;
  if (!settings) return <BootScreen error={error || 'The website could not be loaded.'} onRetry={reload} />;

  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route index element={<Home />} />
        <Route path="*" element={<NotFound />} />
      </Route>

      <Route path="/admin/login" element={<AdminLogin />} />

      <Route path="/admin" element={<ProtectedRoute />}>
        <Route element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="slides" element={<SlidesAdmin />} />
          <Route path="campaign-info" element={<CampaignInfoAdmin />} />
          <Route path="header" element={<HeaderAdmin />} />
          <Route path="comments" element={<CommentsAdmin />} />
          <Route path="users" element={<UsersAdmin />} />
          <Route path="settings" element={<SettingsAdmin />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Route>
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <SiteProvider>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </SiteProvider>
  );
}
