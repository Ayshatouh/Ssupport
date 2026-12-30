import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, Loader2, LockKeyhole, ShieldCheck } from 'lucide-react';
import Seo from '../../components/Seo.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useSite } from '../../context/SiteContext.jsx';

export default function AdminLogin() {
  const { admin, checking, login } = useAuth();
  const { settings } = useSite();
  const navigate = useNavigate();
  const location = useLocation();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!checking && admin) {
    return <Navigate to={location.state?.from?.pathname || '/admin'} replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    if (!username.trim() || !password) {
      setError('Enter your username and password.');
      return;
    }
    setSubmitting(true);
    try {
      await login(username.trim(), password);
      navigate(location.state?.from?.pathname || '/admin', { replace: true });
    } catch (err) {
      setError(err.message || 'Sign-in failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Seo title={`Admin sign in | ${settings.candidateName}`} description="Secure administrative access." />
      <div className="grid min-h-screen bg-cream-50 lg:grid-cols-2">
        {/* Left editorial panel */}
        <div className="relative isolate hidden overflow-hidden bg-green-950 p-12 text-cream-50 lg:flex lg:flex-col lg:justify-between xl:p-16">
          <div className="absolute inset-0 bg-editorial-dots opacity-70" aria-hidden="true" />
          <div className="absolute -left-24 top-1/3 h-96 w-96 rounded-full bg-green-700/30 blur-3xl" aria-hidden="true" />
          <div
            className="pointer-events-none absolute -bottom-16 -right-6 select-none font-display text-[18rem] font-bold leading-none text-cream-50/[0.04]"
            aria-hidden="true"
          >
            2027
          </div>

          <Link to="/" className="relative inline-flex items-center gap-3 self-start">
            <span className="flex h-8 w-8 overflow-hidden rounded-lg" aria-hidden="true">
              <span className="flex-1 bg-green-500" />
              <span className="flex-1 bg-cream-50" />
              <span className="flex-1 bg-accent" />
            </span>
            <span>
              <span className="block font-display text-xl font-bold leading-tight !text-cream-50">{settings.candidateName}</span>
              <span className="mt-0.5 block text-[9px] font-semibold uppercase tracking-[0.16em] text-cream-300/65">
                Kano Central · {settings.electionYear}
              </span>
            </span>
          </Link>

          <div className="relative max-w-lg">
            <p className="eyebrow !text-cream-300 [&::before]:bg-accent">Campaign Manager</p>
            <h1 className="mt-5 font-display text-5xl font-bold leading-[1.06] tracking-[-0.025em] !text-cream-50 xl:text-[3.6rem]">
              One place to keep the campaign current.
            </h1>
            <p className="mt-6 max-w-md text-[15px] leading-8 text-cream-200/70">
              Upload sliding posters, update Why vote for, approve or hide supporter comments and keep every word accurate.
            </p>
            <div className="mt-9 inline-flex items-center gap-3 rounded-2xl border border-cream-50/10 bg-cream-50/[0.04] px-4 py-3">
              <ShieldCheck size={18} className="text-cream-300" aria-hidden="true" />
              <p className="text-xs leading-5 text-cream-200/75">Protected access for authorised campaign administrators only.</p>
            </div>
          </div>

          <p className="relative max-w-sm text-[10px] font-semibold leading-relaxed tracking-[0.06em] text-cream-300/60">
            {settings.footerCredit}
          </p>
        </div>

        {/* Right form panel */}
        <div className="flex items-center justify-center px-5 py-12 sm:px-10 lg:px-14">
          <div className="w-full max-w-md">
            <Link to="/" className="mb-10 inline-flex items-center gap-3 lg:hidden">
              <span className="h-11 w-11 overflow-hidden rounded-full bg-green-100 ring-2 ring-green-900/10">
                <img src={settings.portraitUrl} alt="" className="h-full w-full object-cover" />
              </span>
              <span>
                <span className="block font-display text-lg font-bold leading-tight text-green-950">{settings.candidateName}</span>
                <span className="mt-0.5 block text-[9px] font-semibold uppercase tracking-[0.15em] text-ink-muted">
                  Kano Central · {settings.electionYear}
                </span>
              </span>
            </Link>

            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-green-900 text-cream-50">
              <LockKeyhole size={21} aria-hidden="true" />
            </span>
            <p className="eyebrow mt-7">Administrative access</p>
            <h2 className="mt-3 font-display text-[2.2rem] font-bold leading-[1.1] tracking-[-0.02em]">Sign in to the dashboard</h2>
            <p className="mt-3 text-sm leading-7 text-ink-soft">
              Sign in with your username and password.
            </p>

            {error && (
              <div className="mt-6 rounded-xl border border-accent/25 bg-accent-light/60 px-4 py-3 text-sm leading-6 text-accent-dark" role="alert">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-7 space-y-5" noValidate>
              <div>
                <label htmlFor="admin-username" className="label">Username</label>
                <input
                  id="admin-username"
                  type="text"
                  autoComplete="username"
                  className="field"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  placeholder="admin"
                  required
                />
              </div>
              <div>
                <label htmlFor="admin-password" className="label">Password</label>
                <div className="relative">
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    className="field pr-12"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Enter your password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full text-ink-muted transition hover:bg-green-50 hover:text-green-900"
                  >
                    {showPassword ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}
                  </button>
                </div>
              </div>

              <button type="submit" className="btn-primary w-full" disabled={submitting}>
                {submitting ? (
                  <>
                    <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                    Signing in…
                  </>
                ) : (
                  'Sign in securely'
                )}
              </button>
            </form>

            <Link to="/" className="mt-8 inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.12em] text-green-800 transition hover:text-accent">
              <ArrowLeft size={15} aria-hidden="true" />
              Back to the website
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
