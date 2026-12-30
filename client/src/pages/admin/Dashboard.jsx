import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Image as ImageIcon, Info, MessageSquare, UploadCloud, UserRound } from 'lucide-react';
import { AdminPageHeader, Notice, Spinner } from '../../components/admin/AdminUI.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { api } from '../../lib/api.js';

export default function Dashboard() {
  const { admin } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api('/admin/stats');
      setStats(res.data);
    } catch (err) {
      setError(err.message || 'Dashboard data could not be loaded.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const cards = stats
    ? [
        {
          label: 'Sliding posters',
          value: stats.slides,
          note: `${stats.activeSlides} active on the homepage`,
          to: '/admin/slides',
          Icon: ImageIcon,
          tone: 'bg-green-100 text-green-800',
        },
        {
          label: 'Comments',
          value: stats.totalComments,
          note: `${stats.hiddenComments} waiting for approval, ${stats.approvedComments} approved`,
          to: '/admin/comments',
          Icon: MessageSquare,
          tone: 'bg-accent-light text-accent-dark',
        },
        {
          label: 'Campaign panel blocks',
          value: stats.infoBlocks,
          note: 'Active in the right-hand panel',
          to: '/admin/campaign-info',
          Icon: Info,
          tone: 'bg-cream-200 text-green-900',
        },
      ]
    : [];

  const quickActions = [
    { label: 'Upload a poster', note: 'Sliding posters', to: '/admin/slides?new=1', Icon: UploadCloud },
    { label: 'Review comments', note: 'Approve or hide comments', to: '/admin/comments', Icon: MessageSquare },
    { label: 'Edit campaign panel', note: 'Why vote for Malam Shekarau', to: '/admin/campaign-info', Icon: Info },
    { label: 'Update header', note: 'Photograph, name & party logo', to: '/admin/header', Icon: UserRound },
  ];

  return (
    <>
      <AdminPageHeader
        eyebrow="Overview"
        title={`Welcome back, ${admin?.name?.split(' ')[0] || 'Administrator'}.`}
        description="Every figure below is counted from the website database. Use the shortcuts to update the homepage, review comments or change settings."
      />

      {loading && <Spinner label="Loading dashboard…" />}

      {!loading && error && (
        <Notice type="error">
          {error}{' '}
          <button type="button" className="font-semibold underline underline-offset-2" onClick={load}>
            Try again
          </button>
        </Notice>
      )}

      {!loading && stats && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {cards.map(({ label, value, note, to, Icon, tone }) => (
              <Link
                key={label}
                to={to}
                className="admin-card group p-5 transition duration-300 hover:-translate-y-0.5 hover:shadow-lift sm:p-6"
              >
                <div className="flex items-start justify-between gap-4">
                  <span className={`grid h-11 w-11 place-items-center rounded-2xl ${tone}`}>
                    <Icon size={19} aria-hidden="true" />
                  </span>
                  <ArrowUpRight size={16} className="text-ink-muted/40 transition group-hover:text-accent" aria-hidden="true" />
                </div>
                <p className="mt-6 font-display text-[2.5rem] font-bold leading-none tracking-[-0.02em] text-green-950">{value}</p>
                <p className="mt-2.5 text-[13px] font-semibold text-green-950">{label}</p>
                <p className="mt-1 text-xs text-ink-muted">{note}</p>
              </Link>
            ))}
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-12">
            <section className="admin-card p-6 lg:col-span-7 sm:p-7">
              <div>
                <p className="eyebrow">Shortcuts</p>
                <h2 className="mt-3 font-display text-[1.6rem] font-bold leading-tight">Common tasks</h2>
              </div>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {quickActions.map(({ label, note, to, Icon }) => (
                  <Link
                    key={label}
                    to={to}
                    className="group flex items-center gap-3.5 rounded-2xl border border-green-900/10 bg-cream-50 p-4 transition hover:border-green-900/25 hover:bg-white"
                  >
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-green-900 text-cream-50">
                      <Icon size={17} aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[13px] font-semibold text-green-950">{label}</span>
                      <span className="mt-0.5 block text-[11.5px] text-ink-muted">{note}</span>
                    </span>
                    <ArrowUpRight size={15} className="shrink-0 text-ink-muted/40 transition group-hover:text-accent" aria-hidden="true" />
                  </Link>
                ))}
              </div>
            </section>

            <section className="admin-card flex flex-col justify-between p-6 lg:col-span-5 sm:p-7">
              <div>
                <p className="eyebrow">Publishing standard</p>
                <h2 className="mt-3 font-display text-[1.6rem] font-bold leading-tight">Publish only verified facts.</h2>
                <p className="mt-3 text-sm leading-7 text-ink-soft">
                  Keep the placeholder label on campaign panel blocks until the campaign team supplies verified
                  details. Approve only comments that are suitable for the public website.
                </p>
              </div>
              <div className="mt-6 rounded-2xl bg-green-50 px-4 py-3.5 text-[12.5px] leading-6 text-green-800">
                <span className="font-semibold">Tip:</span> After saving changes, open the public website and check the
                homepage on desktop and mobile.
              </div>
            </section>
          </div>
        </>
      )}
    </>
  );
}
