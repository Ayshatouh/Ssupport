import { useSite } from '../context/SiteContext.jsx';

const FOOTER_CREDIT = 'COURTESY OF GAPOPA CLASS 1985.';

export default function Footer() {
  const { settings } = useSite();
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-green-900/10 bg-white">
      <div className="container-shell flex flex-col items-center gap-2.5 py-8 text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-green-950 sm:text-xs">
          {FOOTER_CREDIT}
        </p>
        <p className="text-[11px] text-ink-muted">
          © {year} {settings.candidateName}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
