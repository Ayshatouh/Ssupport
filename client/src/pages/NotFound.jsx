import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import Seo from '../components/Seo.jsx';
import { useSite } from '../context/SiteContext.jsx';

export default function NotFound() {
  const { settings } = useSite();
  return (
    <>
      <Seo title={`Page not found | ${settings.candidateName}`} description="The page you requested could not be found." />
      <section className="relative isolate flex min-h-[62vh] items-center overflow-hidden bg-cream-50 py-20">
        <div className="absolute inset-0 bg-editorial-grid opacity-60" aria-hidden="true" />
        <div className="container-shell relative text-center">
          <p className="font-display text-[6.5rem] font-bold leading-none text-green-900/10 sm:text-[10rem]" aria-hidden="true">
            404
          </p>
          <p className="eyebrow mt-[-1.5rem] justify-center sm:mt-[-2.5rem]">Page not found</p>
          <h1 className="mx-auto mt-5 max-w-2xl font-display text-4xl font-bold leading-[1.1] tracking-[-0.02em] sm:text-5xl">
            This page does not exist.
          </h1>
          <p className="mx-auto mt-5 max-w-lg text-[15px] leading-8 text-ink-soft">
            Return to the homepage for the campaign posters, the registration link and supporter comments.
          </p>
          <div className="mt-8 flex justify-center">
            <Link to="/" className="btn-primary">
              <ArrowLeft size={16} aria-hidden="true" />
              Back to home
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
