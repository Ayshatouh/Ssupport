import { Link } from 'react-router-dom';
import { useSite } from '../context/SiteContext.jsx';
import SafeImage from './SafeImage.jsx';

const FOOTER_CREDIT = 'COURTESY OF GAPOPA CLASS 1985.';

function PartyMark({ label }) {
  return (
    <div className="flex items-center gap-2.5" aria-label={label}>
      <span className="flex h-10 w-7 shrink-0 overflow-hidden rounded-md border border-green-900/10 shadow-sm" aria-hidden="true">
        <span className="flex-1 bg-green-800" />
        <span className="flex-1 bg-white" />
        <span className="flex-1 bg-accent" />
      </span>
      <span className="leading-tight">
        <span className="block font-display text-lg font-bold tracking-[0.02em] text-green-950">APC</span>
        <span className="hidden text-[8px] font-semibold uppercase tracking-[0.12em] text-ink-muted lg:block">
          All Progressives Congress
        </span>
      </span>
    </div>
  );
}

export default function Header() {
  const { settings } = useSite();
  const loopItems = [0, 1, 2, 3];

  return (
    <>
      <div className="overflow-hidden bg-green-950 text-cream-50" aria-label={FOOTER_CREDIT}>
        <div className="flex w-max animate-marquee items-center py-1.5">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0 items-center" aria-hidden={copy === 1 ? 'true' : undefined}>
              {loopItems.map((item) => (
                <span
                  key={item}
                  className="flex shrink-0 items-center whitespace-nowrap px-8 text-[10px] font-semibold uppercase tracking-[0.24em]"
                >
                  {FOOTER_CREDIT}
                  <span className="ml-8 h-1 w-1 rounded-full bg-accent" aria-hidden="true" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <header className="sticky top-0 z-50 border-b border-green-900/10 bg-cream-50/95 backdrop-blur-md">
        <div className="mx-auto w-full max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="grid min-h-[82px] grid-cols-[auto_minmax(0,1fr)_auto] items-stretch sm:min-h-[96px] lg:min-h-[104px]">
            <Link
              to="/"
              className="flex items-center py-2 pr-3 sm:pr-5 lg:pr-8"
              aria-label={`${settings.candidateName} — home`}
            >
              <span className="relative block h-[64px] w-[52px] shrink-0 overflow-hidden rounded-md border border-green-900/10 bg-green-100 shadow-sm sm:h-[78px] sm:w-[62px] lg:h-[88px] lg:w-[70px]">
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

            <div className="flex flex-col items-center justify-center border-x border-green-900/10 px-3 py-2 text-center">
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
                <img
                  src={settings.logoUrl}
                  alt={`${settings.party} logo`}
                  className="max-h-[48px] w-auto max-w-[76px] object-contain sm:max-h-[60px] sm:max-w-[104px] lg:max-h-[68px]"
                />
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
