(() => {
  const viewer = document.getElementById('hachiProductViewer');
  const image = document.getElementById('hachiProductPageImage');
  const specimen = document.querySelector('.hachi-specimen');
  if (!viewer || !image || !specimen) return;

  const fallback = './assets/hachi-product-page.svg';
  let currentSource = '';
  let refreshToken = 0;

  const scoreProject = (project) => {
    const text = [project.title, project.description, project.label, project.alt, project.mediaName, project.source]
      .filter(Boolean).join(' ').toLocaleLowerCase();
    if (!/(hachi|하치)/i.test(text)) return -1;
    if (project.type !== 'image' && !String(project.mediaMime || '').startsWith('image/')) return -1;
    let score = 100;
    if (/(상세|detail|product\s*page|product\s*detail)/i.test(text)) score += 100;
    if (project.category === '2d-design') score += 30;
    return score;
  };

  const updateFromArchive = async () => {
    const token = ++refreshToken;
    const archive = window.PortfolioArchiveData;
    if (!archive?.getProjects) return;
    const candidate = archive.getProjects()
      .map((project) => ({ project, score: scoreProject(project) }))
      .filter((item) => item.score >= 0)
      .sort((a, b) => b.score - a.score)[0]?.project;
    if (!candidate) return;

    const source = await archive.resolveMedia?.(candidate.id)
      || candidate.source
      || candidate.longformThumb
      || candidate.shortformThumb
      || candidate.pdfThumb
      || candidate.siteThumb;
    if (!source || token !== refreshToken || source === currentSource) return;
    currentSource = source;
    image.src = source;
    image.alt = `${candidate.title || 'HACHI'} 상세페이지 작업물`;
    viewer.scrollTop = 0;
  };

  const showProductPage = () => {
    if (specimen.dataset.activePhase !== '2') return;
    image.src ||= fallback;
    updateFromArchive().catch((error) => console.warn('[HACHI] 상세페이지 작업물을 불러오지 못했습니다.', error));
  };

  const scrollProductPageFromImage = (event) => {
    if (specimen.dataset.activePhase !== '2' || event.target !== image) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const multiplier = event.deltaMode === 1 ? 18 : event.deltaMode === 2 ? viewer.clientHeight : 1;
    viewer.scrollTop += event.deltaY * multiplier;
  };

  image.addEventListener('error', () => {
    if (image.src.endsWith('hachi-product-page.svg')) return;
    currentSource = '';
    image.src = fallback;
  });
  window.addEventListener('wheel', scrollProductPageFromImage, { capture: true, passive: false });
  document.querySelectorAll('[data-brand-phase="2"]').forEach((button) => button.addEventListener('click', showProductPage));
  window.addEventListener('portfolio:archive-ready', updateFromArchive);
  if (!document.documentElement.classList.contains('portfolio-data-loading')) updateFromArchive();
})();
