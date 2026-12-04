(() => {
  const output = document.getElementById('siteViewsCount');
  const client = window.PortfolioSupabaseClient;
  if (!output || !client) return;

  const sessionIdKey = 'sdj-portfolio-view-session-v1';
  const countedKey = 'sdj-portfolio-view-counted-v1';
  const renderCount = (value) => {
    const count = Number(value);
    output.textContent = Number.isFinite(count) && count >= 0
      ? Math.floor(count).toString().padStart(3, '0')
      : '000';
  };
  const createSessionId = () => {
    if (window.crypto?.randomUUID) return window.crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (character) => {
      const random = Math.random() * 16 | 0;
      return (character === 'x' ? random : (random & 3 | 8)).toString(16);
    });
  };
  const getSessionState = () => {
    try {
      let sessionId = sessionStorage.getItem(sessionIdKey);
      if (!sessionId) {
        sessionId = createSessionId();
        sessionStorage.setItem(sessionIdKey, sessionId);
      }
      return { sessionId, counted: sessionStorage.getItem(countedKey) === '1' };
    } catch (error) {
      console.warn('[Site stats] Session storage is unavailable.', error);
      return { sessionId: createSessionId(), counted: false };
    }
  };

  const loadCount = async () => {
    const session = getSessionState();
    if (!session.counted) {
      const { data, error } = await client.rpc('increment_site_views', { p_session_id: session.sessionId });
      if (!error) {
        try { sessionStorage.setItem(countedKey, '1'); } catch { /* The RPC remains idempotent for this session ID. */ }
        renderCount(data);
        return;
      }
      console.warn('[Site stats] Could not record this visit.', error);
    }

    const { data, error } = await client.from('site_stats').select('total_views').eq('id', true).maybeSingle();
    if (error) {
      console.warn('[Site stats] Could not load the public visit count.', error);
      return;
    }
    renderCount(data?.total_views ?? 0);
  };

  loadCount().catch((error) => console.warn('[Site stats] Visitor counter initialization failed.', error));
  client.channel('site-stats-live-counter')
    .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'site_stats', filter: 'id=eq.true' }, (payload) => {
      renderCount(payload.new?.total_views);
    })
    .subscribe();
})();
