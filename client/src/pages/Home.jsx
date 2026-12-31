import { useEffect, useRef, useState } from 'react';
import { PenLine } from 'lucide-react';
import Seo from '../components/Seo.jsx';
import HeroSlider from '../components/HeroSlider.jsx';
import CampaignPanel from '../components/CampaignPanel.jsx';
import CommentsSection from '../components/CommentsSection.jsx';
import { useSite } from '../context/SiteContext.jsx';
import { api } from '../lib/api.js';

function VoteBanner({ settings }) {
  return (
    <section
      aria-label={`Vote for ${settings.candidateName}`}
      className="relative z-10 isolate overflow-hidden bg-green-950 py-12 text-center text-cream-50 sm:py-16"
    >
      <div className="absolute inset-0 bg-editorial-dots opacity-60" aria-hidden="true" />
      <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-green-700/25 blur-3xl" aria-hidden="true" />
      <div className="absolute -bottom-28 -left-20 h-72 w-72 rounded-full bg-green-700/20 blur-3xl" aria-hidden="true" />

      <div className="container-shell relative">
        <p className="text-[10px] font-semibold uppercase tracking-[0.42em] text-[#E8B4AE] sm:text-xs">Vote For</p>
        <p className="mx-auto mt-4 max-w-5xl font-display text-[1.9rem] font-bold uppercase leading-[1.08] tracking-[-0.015em] !text-cream-50 sm:text-[2.8rem] lg:text-[3.5rem]">
          {settings.candidateName}
          {settings.traditionalTitle && (
            <span className="mt-2 block font-medium italic normal-case tracking-[-0.01em] text-[#F3D2CD]">
              ({settings.traditionalTitle})
            </span>
          )}
        </p>
        <div className="mx-auto mt-6 w-fit border-t border-cream-50/20 px-8 pt-5">
          <p className="font-display text-xl italic text-cream-100 sm:text-2xl">As Senator</p>
          <p className="mt-1.5 text-[11px] font-semibold uppercase tracking-[0.24em] text-cream-200/90 sm:text-[12px]">
            Kano Central, {settings.electionYear}
          </p>
        </div>
      </div>
    </section>
  );
}

function SupportersSection({ candidateName, electionYear, commentsVisible }) {
  return (
    <section
      id="supporters"
      aria-labelledby="supporters-heading"
      className="relative z-20 -mt-16 scroll-mt-[5.75rem] pb-8 sm:-mt-20 sm:pb-10"
    >
      <div className="container-shell">
        <div className="relative mx-auto max-w-4xl overflow-hidden rounded-2xl border border-green-900/10 bg-white px-5 py-4 shadow-[0_22px_50px_-12px_rgba(6,32,24,0.45),0_8px_16px_-8px_rgba(6,32,24,0.2)] sm:px-6 sm:py-4">
          <div className="absolute inset-y-0 left-0 w-1.5 bg-accent" aria-hidden="true" />
          <div className="flex flex-col gap-3 pl-2 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
            <div className="min-w-0">
              <p className="eyebrow !text-[10px]">Supporters</p>
              <h2
                id="supporters-heading"
                className="mt-1 font-display text-[1.15rem] font-bold leading-tight tracking-[-0.02em] text-green-950 sm:text-[1.35rem]"
              >
                Show your support.
              </h2>
              <p className="mt-1 max-w-xl text-[12.5px] leading-5 text-ink-soft">
                Stand with {candidateName} for Senate, Kano Central {electionYear}.
              </p>
            </div>
            {commentsVisible && (
              <a href="#comments" className="btn-primary shrink-0 px-5 py-2.5 text-[13px] sm:w-auto">
                <PenLine size={14} aria-hidden="true" />
                Write a comment
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const { settings, infoBlocks } = useSite();
  const [slides, setSlides] = useState([]);
  const [slidesLoading, setSlidesLoading] = useState(true);
  const [heroInView, setHeroInView] = useState(true);
  const heroRef = useRef(null);

  useEffect(() => {
    let active = true;
    api('/slides')
      .then((res) => {
        if (active) setSlides(res.data || []);
      })
      .catch(() => {
        if (active) setSlides([]);
      })
      .finally(() => {
        if (active) setSlidesLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const el = heroRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver(
      ([entry]) => setHeroInView(entry.isIntersecting),
      { threshold: 0 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <>
      <Seo title={settings.siteTitle} description={settings.siteDescription} />

      {/* HEADER HERO — sliding posters on the left (70%), campaign panel on the right (30%) */}
      <section
        ref={heroRef}
        className={`relative z-0 overflow-hidden bg-cream-50 pb-8 pt-3 sm:pb-10 sm:pt-4 ${
          heroInView ? '' : 'invisible pointer-events-none'
        }`}
        aria-label="Campaign homepage"
        aria-hidden={!heroInView}
      >
        <div className="container-shell">
          <div className="grid gap-4 lg:h-[calc(100svh-190px)] lg:min-h-[420px] lg:max-h-[820px] lg:grid-cols-[minmax(0,7fr)_minmax(0,3fr)] lg:gap-5">
            <div className="h-[400px] sm:h-[480px] md:h-[560px] lg:h-full">
              {slidesLoading ? (
                <div className="h-full min-h-[360px] animate-pulse rounded-[26px] bg-green-100" role="status" aria-label="Loading sliding posters" />
              ) : (
                <HeroSlider slides={slides} />
              )}
            </div>
            <CampaignPanel
              blocks={infoBlocks}
              candidateName={settings.candidateName}
              officeLine={`Kano Central · ${settings.electionYear}`}
            />
          </div>
        </div>
      </section>

      <SupportersSection
        candidateName={settings.candidateName}
        electionYear={settings.electionYear}
        commentsVisible={Boolean(settings.commentsSectionVisible)}
      />

      <VoteBanner settings={settings} />

      {settings.commentsSectionVisible && <CommentsSection />}
    </>
  );
}
