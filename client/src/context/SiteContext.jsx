import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api.js';

const SiteContext = createContext(null);

export function SiteProvider({ children }) {
  const [settings, setSettings] = useState(null);
  const [infoBlocks, setInfoBlocks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [siteRes, infoRes] = await Promise.all([api('/site'), api('/campaign-info')]);
      setSettings(siteRes.data);
      setInfoBlocks(infoRes.data || []);
    } catch (err) {
      setError(err.message || 'The website could not be loaded.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const value = useMemo(
    () => ({
      settings,
      infoBlocks,
      loading,
      error,
      reload: load,
      setSettings,
      setInfoBlocks,
    }),
    [settings, infoBlocks, loading, error, load],
  );

  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

export function useSite() {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error('useSite must be used inside SiteProvider.');
  return ctx;
}
