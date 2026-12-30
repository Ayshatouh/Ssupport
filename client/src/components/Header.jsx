import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSite } from '../context/SiteContext.jsx';
import SafeImage from './SafeImage.jsx';

const CIRCLE =
  'relative block h-[52px] w-[52px] shrink-0 overflow-hidden rounded-full border border-green-900/10 bg-green-100 shadow-sm sm:h-[60px] sm:w-[60px] lg:h-[68px] lg:w-[68px]';

function PartyMark({ label }) {
  return (
    <span className={CIRCLE} aria-label={label}>
      <span className="flex h-full w-full" aria-hidden="true">
        <span className="flex-1 bg-green-800" />
        <span className="flex-1 bg-white" />
        <span className="flex-1 bg-accent" />
      </span>
    </span>
  );
}

export default function Header() {
  const { settings } = useSite();
  const credit = settings.footerCredit;
  const loopItems = [0, 1, 2, 3];
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <div className="overflow-hidden bg-green-950 text-cream-50" aria-label={credit}>
        <div className="flex w-max animate-marquee items-center py-1.5">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0 items-center" aria-hidden={copy === 1 ? 'true' : undefined}>
              {loopItems.map((item) => (
                <span
                  key={item}
                  className="flex shrink-0 items-center whitespace-nowrap px-8 text-[10px] font-semibold tracking-[0.12em] sm:text-[11px]"
                >
                  {credit}
                  <span className="ml-8 h-1 w-1 rounded-full bg-accent" aria-hidden="true" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <header
        className={`sticky top-0 z-50 border-b border-green-900/10 transition-[background-color,box-shadow,backdrop-filter] duration-300 ${
          scrolled
            ? 'relative bg-cream-50/55 shadow-[0_12px_40px_-18px_rgba(6,32,24,0.3)] backdrop-blur-2xl'
            : 'relative bg-cream-50/95 backdrop-blur-md'
        }`}
      >
        {scrolled && (
          <span
            className="pointer-events-none absolute inset-x-0 top-0 h-full bg-gradient-to-b from-white/55 via-white/10 to-transparent"
            aria-hidden="true"
          />
        )}
        <div className="relative mx-auto w-full max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="grid min-h-[72px] grid-cols-[auto_minmax(0,1fr)_auto] items-stretch sm:min-h-[82px] lg:min-h-[90px]">
            <Link
              to="/"
              className="flex items-center py-2 pr-3 sm:pr-5 lg:pr-8"
              aria-label={`${settings.candidateName} — home`}
            >
              <span className={CIRCLE}>
                <SafeImage
                  src={settings.portraitUrl}
                  alt={settings.portraitAlt || `Photograph of ${settings.candidateName}`}
                  eager
                  className="h-full w-full"
                  imgClassName="h-full w-full object-cover object-top"
                  fallbackLabel="Photograph"
                />
              </span>
            </Link>

            <div className="flex flex-col items-center justify-center px-3 py-2 text-center">
              <p className="font-display text-[clamp(1.15rem,3.6vw,2.1rem)] font-bold leading-[1.05] tracking-[-0.02em] text-green-950">
                {settings.candidateName}
              </p>
              <p className="mt-1.5 flex items-center gap-2 text-[8.5px] font-semibold uppercase tracking-[0.22em] text-accent sm:text-[10px]">
                <span className="h-px w-4 bg-accent" aria-hidden="true" />
                For Senate
                <span className="h-px w-4 bg-accent" aria-hidden="true" />
              </p>
            </div>

            <div className="flex items-center justify-end py-2 pl-3 sm:pl-5 lg:pl-8">
              {settings.logoUrl ? (
                <span className={`${CIRCLE} bg-white`}>
                  <img
                    src={settings.logoUrl}
                    alt={`${settings.party} logo`}
                    className="h-full w-full object-contain p-1.5"
                  />
                </span>
              ) : (
                <PartyMark label={`${settings.party} logo`} />
              )}
            </div>
          </div>
        </div>
      </header>
    </>
  );
}
