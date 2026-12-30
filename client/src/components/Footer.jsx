import { useSite } from '../context/SiteContext.jsx';

export default function Footer() {
  const { settings } = useSite();

  return (
    <footer className="border-t border-green-900/10 bg-white">
      <div className="container-shell flex flex-col items-center gap-2.5 py-8 text-center">
        <p className="max-w-xl text-[11px] font-semibold leading-relaxed tracking-[0.04em] text-green-950 sm:text-xs">
          {settings.footerCredit}
        </p>
        <p className="text-[11px] text-ink-muted">© 2027 Himma Computer Technologies. All rights reserved.</p>
      </div>
    </footer>
  );
}
