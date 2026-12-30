import { Check } from 'lucide-react';

function PointRow({ text }) {
  return (
    <li className="flex items-start gap-3 py-2.5">
      <span
        className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-green-900 text-cream-50"
        aria-hidden="true"
      >
        <Check size={14} strokeWidth={3} />
      </span>
      <span className="min-w-0 text-[15.5px] font-bold leading-snug text-green-950 sm:text-[16.5px]">{text}</span>
    </li>
  );
}

export default function CampaignPanel({
  blocks = [],
  candidateName = 'Malam Ibrahim Shekarau',
  officeLine = 'Kano Central · 2027',
  className = '',
}) {
  const points = blocks.map((block) => block.heading).filter(Boolean);
  const loop = points.length ? [...points, ...points] : [];

  return (
    <aside
      className={`flex min-h-0 flex-col overflow-hidden rounded-[26px] border border-green-900/15 bg-[#EDF0E8] shadow-[0_18px_40px_-28px_rgba(6,32,24,0.45)] ${className}`}
      aria-labelledby="why-shekarau-heading"
    >
      <header className="relative isolate overflow-hidden bg-green-950 px-5 pb-6 pt-6 text-center sm:px-6 sm:pb-7 sm:pt-7">
        <span className="absolute inset-x-0 top-0 z-10 grid h-[5px] grid-cols-3" aria-hidden="true">
          <span className="bg-[#3DDC84]" />
          <span className="bg-cream-50" />
          <span className="bg-accent" />
        </span>
        <div className="absolute inset-0 bg-editorial-dots opacity-30" aria-hidden="true" />
        <div className="absolute -right-12 -top-16 h-36 w-36 rounded-full bg-green-700/30 blur-3xl" aria-hidden="true" />
        <div className="absolute -bottom-16 -left-10 h-32 w-32 rounded-full bg-green-800/40 blur-3xl" aria-hidden="true" />

        <h2 id="why-shekarau-heading" className="relative">
          <span className="flex items-center justify-center gap-3 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#E8B4AE]">
            <span className="h-px w-7 bg-[#E8B4AE]/55" aria-hidden="true" />
            Why vote for
            <span className="h-px w-7 bg-[#E8B4AE]/55" aria-hidden="true" />
          </span>
          <span className="mt-3 block font-display text-[1.45rem] font-bold leading-[1.12] tracking-[-0.02em] !text-cream-50 xl:text-[1.6rem] 2xl:text-[1.75rem]">
            {candidateName}
          </span>
        </h2>
        <p className="relative mt-2.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-cream-300/75">
          {officeLine}
        </p>
      </header>

      <div className="flex min-h-0 flex-1 flex-col px-5 py-5 sm:px-6 sm:py-6 lg:px-5 lg:py-5 xl:px-6 xl:py-6">
        <p className="eyebrow shrink-0">At a glance</p>
        {points.length > 0 ? (
          <div className="relative mt-3 min-h-[220px] flex-1 overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,black_12%,black_88%,transparent)]">
            <ul className="animate-marquee-y hover:[animation-play-state:paused]" aria-label="Campaign points">
              {loop.map((text, index) => (
                <PointRow key={`${text}-${index}`} text={text} />
              ))}
            </ul>
          </div>
        ) : (
          <p className="mt-3 flex-1 rounded-xl border border-dashed border-green-900/15 bg-white/40 p-4 text-sm leading-6 text-ink-soft">
            Campaign points will appear here once they are added in the admin panel.
          </p>
        )}
      </div>
    </aside>
  );
}
