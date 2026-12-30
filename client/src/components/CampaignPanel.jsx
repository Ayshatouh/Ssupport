import { Info } from 'lucide-react';

export default function CampaignPanel({ blocks = [], candidateName = 'Malam Ibrahim Shekarau', className = '' }) {
  const hasPlaceholder = blocks.some((block) => block.isPlaceholder);

  return (
    <aside
      className={`flex min-h-0 flex-col rounded-[26px] border border-green-900/10 bg-[#EDF0E8] p-5 sm:p-7 lg:overflow-y-auto lg:p-5 xl:p-6 2xl:p-8 no-scrollbar ${className}`}
      aria-labelledby="why-shekarau-heading"
    >
      <div className="relative mx-auto w-full max-w-[340px] px-7 py-5 text-center sm:px-9 sm:py-6 lg:px-6 lg:py-5 2xl:px-9 2xl:py-7">
        <svg
          viewBox="0 0 300 120"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full text-green-900/30"
          aria-hidden="true"
        >
          <polygon
            points="20,2 280,2 298,60 280,118 20,118 2,60"
            fill="rgba(253,252,248,0.55)"
            stroke="currentColor"
            strokeWidth="1.5"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <h2
          id="why-shekarau-heading"
          className="relative font-display font-bold text-green-950"
        >
          <span className="block font-sans text-[9.5px] font-semibold uppercase tracking-[0.2em] !text-accent">
            Why vote for
          </span>
          <span className="mt-2 block text-[1.55rem] leading-[1.08] tracking-[-0.015em] xl:text-[1.5rem] 2xl:text-[1.9rem]">
            {candidateName}
          </span>
        </h2>
      </div>

      <div className="mt-5 flex flex-1 flex-col border-t border-green-900/10 pt-4 sm:mt-6 sm:pt-5">
        <p className="eyebrow">My Candidature</p>

        {blocks.length > 0 ? (
          <div className="mt-3 flex-1 divide-y divide-green-900/10">
            {blocks.map((block, blockIndex) => (
              <div key={block.id} className="flex gap-3 py-3 first:pt-1 xl:gap-3.5 2xl:gap-4 2xl:py-4">
                <span
                  className="w-7 shrink-0 pt-0.5 font-display text-[1.25rem] font-semibold italic leading-none text-accent xl:text-[1.4rem]"
                  aria-hidden="true"
                >
                  {String(blockIndex + 1).padStart(2, '0')}
                </span>
                <div className="min-w-0">
                  <h3 className="font-sans text-[13px] font-bold leading-snug tracking-[0.005em] text-green-950 xl:text-[13.5px]">
                    {block.heading}
                  </h3>
                  <p className="mt-1 text-[12px] leading-[1.6] text-ink-soft 2xl:text-[12.5px]">
                    {block.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-3 flex-1 rounded-xl border border-dashed border-green-900/15 bg-white/40 p-4 text-sm leading-6 text-ink-soft">
            Details of the candidature will be published here once approved by the campaign team.
          </p>
        )}

        {hasPlaceholder && (
          <p className="mt-3 flex items-start gap-2 border-t border-green-900/10 pt-3 text-[10px] leading-relaxed text-ink-muted">
            <Info size={13} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
            <span>Placeholder content — verified campaign details will replace this note.</span>
          </p>
        )}
      </div>
    </aside>
  );
}
