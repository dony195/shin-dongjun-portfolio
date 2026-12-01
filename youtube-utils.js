(() => {
  const parse = (input) => {
    try {
      const url = new URL(String(input || '').trim());
      const host = url.hostname.toLowerCase().replace(/^www\./, '');
      const isYouTubeHost = host === 'youtu.be'
        || host === 'youtube.com'
        || host.endsWith('.youtube.com')
        || host === 'youtube-nocookie.com'
        || host.endsWith('.youtube-nocookie.com');
      if (!isYouTubeHost) return null;
      const parts = url.pathname.split('/').filter(Boolean);
      let id = '';
      if (host === 'youtu.be') id = parts[0] || '';
      else if (url.pathname === '/watch') id = url.searchParams.get('v') || '';
      else if (['shorts', 'embed', 'live', 'v'].includes(parts[0])) id = parts[1] || '';
      if (!/^[A-Za-z0-9_-]+$/.test(id)) return null;
      return {
        id,
        isShort: parts[0] === 'shorts',
        watchUrl: parts[0] === 'shorts'
          ? `https://www.youtube.com/shorts/${id}`
          : `https://www.youtube.com/watch?v=${id}`
      };
    } catch { return null; }
  };
  window.PortfolioYouTube = Object.freeze({ parse });
})();
