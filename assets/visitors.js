// One count for both homepage URLs. Previews and local copies never report visits.
(() => {
  const counter = document.querySelector('[data-home-visitors]');
  if (!counter || location.origin !== 'https://riccioverflow.github.io' ||
      !['/', '/index.html'].includes(location.pathname)) return;

  async function showVisitors() {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    try {
      // Busuanzi estimates unique visitors. Only send the public root URL.
      const response = await fetch('https://busuanzi.9420.ltd/api', {
        method: 'POST',
        headers: { 'x-bsz-referer': location.origin + '/' },
        referrerPolicy: 'no-referrer',
        credentials: 'omit',
        redirect: 'error',
        cache: 'no-store',
        signal: controller.signal,
      });
      if (!response.ok) return;
      const result = await response.json();
      const visitors = result?.data?.page_uv;
      if (result?.success !== true || !Number.isSafeInteger(visitors) || visitors < 1) return;

      counter.querySelector('span').textContent = visitors.toLocaleString('en-US');
      counter.hidden = false;
    } catch {
      // Leave the count hidden if the service is unavailable or blocked.
    } finally {
      clearTimeout(timer);
    }
  }

  if (document.prerendering) {
    document.addEventListener('prerenderingchange', showVisitors, { once: true });
  } else {
    showVisitors();
  }
})();
