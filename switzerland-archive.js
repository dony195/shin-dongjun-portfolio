(() => {
  const section = document.querySelector('[data-scene-page="3"]');
  const stage = section?.querySelector('[data-coverflow]');
  const track = section?.querySelector('[data-coverflow-track]');
  if (!section || !stage || !track) return;

  const STORAGE_KEY = 'sdj-portfolio-work-archive-v1';
  const DB_NAME = 'sdj-portfolio-work-media-v1';
  const DB_STORE = 'uploads';
  const SUPABASE_URL = 'https://iezmajdwatziykrxgmcc.supabase.co';
  const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_2VpUu0blrzcSKY5b0Fn7bw_7HIeVb94';
  const STORAGE_BUCKET = 'portfolio-assets';
  const PARIS_CONFIG_PREFIX = '__paris-showcase-track-';
  const supabaseClient = window.supabase?.createClient
    ? window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY)
    : null;
  window.PortfolioSupabaseClient = supabaseClient;
  const adminMode = ['localhost', '127.0.0.1'].includes(location.hostname)
    || location.protocol === 'file:'
    || new URLSearchParams(location.search).get('admin') === 'true';
  const defaultSource = './assets/Still Here With This Glass.mp4';
  const defaultProjects = [
    { id: 'form-feel', type: 'video', title: 'FORM / FEEL', category: 'projects', label: 'POSTER · MOTION', segment: 0, source: defaultSource, description: '이미지와 움직임으로 시각적 분위기를 구성한 대표 작업입니다.', periodStart: '', periodEnd: '', tools: ['After Effects', 'Photoshop'], link: '' },
    { id: 'motion-reel', type: 'video', title: 'MOTION REEL', category: 'video', label: 'MOTION GRAPHICS', segment: 3, source: defaultSource, description: '리듬과 타이포그래피를 중심으로 편집한 모션 작업입니다.', periodStart: '', periodEnd: '', tools: ['After Effects', 'Premiere Pro'], link: '' },
    { id: 'visual-film', type: 'video', title: 'VISUAL FILM', category: 'video', label: 'VIDEO · ART DIRECTION', segment: 6, source: defaultSource, description: '장면의 색과 흐름을 탐구한 영상 작업입니다.', periodStart: '', periodEnd: '', tools: ['Premiere Pro', 'After Effects'], link: '' },
    { id: 'type-study', type: 'image', title: 'TYPE STUDY', category: '2d-design', label: '2D POSTER · IMAGE', source: './assets/archive-type-study-specimen.svg', alt: '타이포그래피 포스터 스터디', description: '글자와 이미지의 관계를 실험한 그래픽 스터디입니다.', periodStart: '', periodEnd: '', tools: ['Illustrator', 'Photoshop'], link: '' },
    { id: 'hachi-campaign', type: 'video', title: 'HACHI CAMPAIGN', category: 'projects', label: 'BRAND · MOTION', segment: 12, source: defaultSource, description: 'HACHI 의류 브랜드의 비주얼 방향을 구상한 프로젝트입니다.', periodStart: '', periodEnd: '', tools: ['Illustrator', 'Photoshop'], link: '' },
    { id: 'night-shift', type: 'video', title: 'NIGHT SHIFT', category: 'video', label: 'VISUAL FILM', segment: 15, source: defaultSource, description: '야간의 빛과 움직임을 담은 영상 기록입니다.', periodStart: '', periodEnd: '', tools: ['Premiere Pro', 'After Effects'], link: '' },
    { id: 'city-walk', type: 'video', title: 'CITY WALK', category: 'projects', label: 'EDITING · 2D GRAPHIC', segment: 18, source: defaultSource, description: '도시의 장면을 그래픽과 편집으로 재구성했습니다.', periodStart: '', periodEnd: '', tools: ['Premiere Pro', 'Photoshop'], link: '' },
    { id: 'afterimage', type: 'video', title: 'AFTERIMAGE', category: 'video', label: 'VIDEO · EXPERIMENT', segment: 21, source: defaultSource, description: '잔상과 화면의 움직임을 실험한 영상 작업입니다.', periodStart: '', periodEnd: '', tools: ['After Effects'], link: '' }
  ];
  const canonicalCategory = (value) => {
    const normalized = String(value || '').trim().toUpperCase().replace(/\s+/g, ' ');
    if (['2D-DESIGN', '2D DESIGN', '2D / DETAIL', '2D/DETAIL', '2D-DETAIL'].includes(normalized)) return '2d-design';
    if (['AI-FILM', 'AI FILM', 'AIFILM'].includes(normalized)) return 'ai-film';
    if (normalized === 'VIDEO') return 'video';
    if (normalized === 'PROJECTS') return 'projects';
    return 'projects';
  };
  const normalizeProject = (project, index) => ({
    id: String(project?.id || `project-${index}-${Date.now()}`),
    type: ['image', 'video', 'pdf'].includes(String(project?.type || '').toLocaleLowerCase())
      ? String(project.type).toLocaleLowerCase()
      : String(project?.mediaMime || project?.media_mime || '').toLocaleLowerCase() === 'application/pdf' ? 'pdf' : 'video',
    title: String(project?.title || `UNTITLED ${String(index + 1).padStart(2, '0')}`),
    category: canonicalCategory(project?.category),
    label: String(project?.label || (project?.type === 'image' ? '2D DESIGN' : 'VIDEO')),
    description: String(project?.description || ''),
    role: String(project?.role || ''),
    periodStart: String(project?.periodStart || ''),
    periodEnd: String(project?.periodEnd || ''),
    tools: Array.isArray(project?.tools) ? project.tools.map(String).slice(0, 20) : [],
    contribution: project?.contribution == null || project.contribution === '' ? 100 : Math.max(0, Math.min(100, Math.round(Number(project.contribution) / 5) * 5 || 0)),
    link: String(project?.link || ''),
    source: String(project?.source || ''),
    pdfUrl: String(project?.pdfUrl || project?.pdf_url || (project?.type === 'pdf' ? project?.source : '') || ''),
    shortformUrl: String(project?.shortformUrl || project?.shortform_url || ''),
    longformUrl: String(project?.longformUrl || project?.longform_url || ''),
    siteUrl: String(project?.siteUrl || project?.site_url || ''),
    longformThumb: String(project?.longformThumb || project?.longform_thumb || ''),
    longformThumbPath: String(project?.longformThumbPath || project?.longform_thumb_path || ''),
    shortformThumb: String(project?.shortformThumb || project?.shortform_thumb || ''),
    shortformThumbPath: String(project?.shortformThumbPath || project?.shortform_thumb_path || ''),
    pdfThumb: String(project?.pdfThumb || project?.pdf_thumb || ''),
    pdfThumbPath: String(project?.pdfThumbPath || project?.pdf_thumb_path || ''),
    pdfStoragePath: String(project?.pdfStoragePath || project?.pdf_storage_path || ''),
    siteThumb: String(project?.siteThumb || project?.site_thumb || ''),
    siteThumbPath: String(project?.siteThumbPath || project?.site_thumb_path || ''),
    storagePath: String(project?.storagePath || project?.storage_path || ''),
    mediaKey: String(project?.mediaKey || ''),
    mediaName: String(project?.mediaName || ''),
    mediaMime: String(project?.mediaMime || ''),
    segment: Number(project?.segment) || 0,
    alt: String(project?.alt || project?.title || '')
  });

  let legacyProjects = [];
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored !== null) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed)) legacyProjects = parsed.map(normalizeProject);
    }
  } catch (error) { console.warn('[Archive] Could not read saved projects.', error); }
  let projects = (adminMode && legacyProjects.length ? legacyProjects : defaultProjects).map(normalizeProject);
  let cloudHasRows = false;
  let currentUser = null;
  let isAdminUser = false;

  const mediaUrls = new Map();
  let dbPromise;
  const openMediaDb = () => {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      if (!('indexedDB' in window)) return reject(new Error('이 브라우저는 로컬 미디어 저장을 지원하지 않습니다.'));
      const request = indexedDB.open(DB_NAME, 1);
      request.onupgradeneeded = () => request.result.createObjectStore(DB_STORE);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error('미디어 저장소를 열 수 없습니다.'));
    });
    return dbPromise;
  };
  const mediaTransaction = async (mode, action) => {
    const db = await openMediaDb();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(DB_STORE, mode);
      const store = transaction.objectStore(DB_STORE);
      const request = action(store);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error('미디어 저장에 실패했습니다.'));
      transaction.onerror = () => reject(transaction.error || new Error('미디어 저장에 실패했습니다.'));
    });
  };
  const saveBlob = (key, blob) => mediaTransaction('readwrite', (store) => store.put(blob, key));
  const getBlob = (key) => mediaTransaction('readonly', (store) => store.get(key));
  const removeBlob = (key) => mediaTransaction('readwrite', (store) => store.delete(key));
  const sourceFor = async (project) => {
    if (project.mediaKey) {
      if (mediaUrls.has(project.mediaKey)) return mediaUrls.get(project.mediaKey);
      try {
        const blob = await getBlob(project.mediaKey);
        if (blob) {
          const url = URL.createObjectURL(blob);
          mediaUrls.set(project.mediaKey, url);
          return url;
        }
      } catch (error) { console.warn('[Archive] Could not load uploaded media.', error); }
    }
    return project.source;
  };
  const persist = (nextProjects) => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(nextProjects.map((item) => normalizeProject(item, 0)))); }
    catch (error) { console.warn('[Archive] Could not cache cloud projects locally.', error); }
    projects = nextProjects;
  };

  const filterButtons = [...section.querySelectorAll('[data-archive-filter]')];
  const prevButton = section.querySelector('[data-coverflow-prev]');
  const nextButton = section.querySelector('[data-coverflow-next]');
  const indexNavigation = section.querySelector('[data-coverflow-indexes]');
  const pagePrevButton = section.querySelector('[data-coverflow-page-prev]');
  const pageNextButton = section.querySelector('[data-coverflow-page-next]');
  const pageCurrentOutput = section.querySelector('[data-coverflow-page-current]');
  const pageTotalOutput = section.querySelector('[data-coverflow-page-total]');
  const currentOutput = section.querySelector('[data-coverflow-current]');
  const totalOutput = section.querySelector('[data-coverflow-total]');
  const INDEX_PAGE_SIZE = 10;
  const adminTools = section.querySelector('[data-archive-admin-tools]');
  const adminStatus = section.querySelector('[data-archive-admin-status]');
  const addButton = section.querySelector('[data-archive-add]');
  const authButton = section.querySelector('[data-archive-auth]');
  const migrateButton = section.querySelector('[data-archive-migrate]');
  if (adminTools) adminTools.hidden = !adminMode;

  let cards = [];
  let visibleCards = [];
  let indexButtons = [];
  let activeIndex = 0;
  let activeFilter = 'all';
  let pointerStart = null;
  let dragMoved = false;
  let suppressNextClick = false;
  let wheelDelta = 0;
  let wheelVelocity = 0;
  let lastWheelAt = 0;
  let wheelIdleTimer = 0;
  const clearPendingCarouselWheel = () => {
    if (wheelIdleTimer) window.clearTimeout(wheelIdleTimer);
    wheelIdleTimer = 0;
    wheelDelta = 0;
    wheelVelocity = 0;
    lastWheelAt = 0;
  };
  let modalReturnFocus = null;
  let modalVideo = null;
  let modalCloseTimer = 0;
  let editorObjectUrl = '';
  const projectPreviewUrls = new Set();
  const clearProjectPreviewUrls = () => {
    projectPreviewUrls.forEach((url) => URL.revokeObjectURL(url));
    projectPreviewUrls.clear();
  };
  let lightboxReturnFocus = null;
  let lightboxCloseTimer = 0;

  const modal = document.createElement('div');
  modal.className = 'archive-detail-modal';
  modal.hidden = true;
  modal.innerHTML = '<button class="archive-detail-modal__scrim" type="button" data-modal-dismiss aria-label="상세 창 닫기"></button><section class="archive-detail-dialog" role="dialog" aria-modal="true" tabindex="-1" aria-labelledby="archiveModalTitle"><button class="archive-detail-close" type="button" data-modal-close aria-label="닫기">×</button><div class="archive-detail-content" data-modal-content></div></section>';
  section.append(modal);
  const modalContent = modal.querySelector('[data-modal-content]');
  const dialog = modal.querySelector('.archive-detail-dialog');
  const lightbox = document.createElement('div');
  lightbox.className = 'archive-image-lightbox';
  lightbox.hidden = true;
  lightbox.setAttribute('aria-label', '작품 원본 이미지');
  lightbox.innerHTML = '<button class="archive-image-lightbox__scrim" type="button" data-lightbox-dismiss aria-label="원본 이미지 닫기"></button><button class="archive-image-lightbox__close" type="button" data-lightbox-close aria-label="닫기">×</button><img class="archive-image-lightbox__image" alt=""><button class="archive-image-lightbox__top" type="button" data-lightbox-top hidden>↑ TOP</button>';
  document.body.append(lightbox);
  const lightboxImage = lightbox.querySelector('.archive-image-lightbox__image');
  const lightboxCloseButton = lightbox.querySelector('[data-lightbox-close]');
  const lightboxTopButton = lightbox.querySelector('[data-lightbox-top]');

  const closeLightbox = (restoreFocus = true) => {
    if (lightbox.hidden) return;
    lightbox.classList.remove('is-open');
    if (lightboxCloseTimer) window.clearTimeout(lightboxCloseTimer);
    lightboxCloseTimer = window.setTimeout(() => {
      lightbox.hidden = true;
      lightboxCloseTimer = 0;
      if (restoreFocus && !modal.hidden) lightboxReturnFocus?.focus?.();
      lightboxReturnFocus = null;
    }, 180);
  };
  const openLightbox = (source, alt, focusTarget, longImage = false) => {
    if (!source) return;
    if (lightboxCloseTimer) window.clearTimeout(lightboxCloseTimer);
    lightboxReturnFocus = focusTarget || document.activeElement;
    lightbox.classList.toggle('is-long-image', longImage);
    lightboxTopButton.hidden = !longImage;
    lightbox.scrollTop = 0;
    lightboxImage.src = source;
    lightboxImage.alt = alt || '작품 원본 이미지';
    lightbox.hidden = false;
    requestAnimationFrame(() => {
      lightbox.classList.add('is-open');
      lightboxCloseButton.focus();
    });
  };
  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox || event.target.matches('[data-lightbox-dismiss], [data-lightbox-close]')) closeLightbox();
  });
  lightbox.addEventListener('wheel', (event) => event.stopPropagation(), { passive: true });
  lightboxTopButton.addEventListener('click', () => lightbox.scrollTo({ top: 0, behavior: 'smooth' }));

  const pad = (value) => String(value).padStart(2, '0');
  const categoryName = (category) => ({ '2d-design': '2D / DETAIL', video: 'VIDEO', 'ai-film': 'AI FILM', projects: 'PROJECTS' }[canonicalCategory(category)] || 'PROJECTS');
  const toolOptions = ['#Photoshop', '#Illustrator', '#Premiere Pro', '#After Effects', '#InDesign', '#Canva', '#MiriCanvas', '#Figma', '#Blender 3D', '#Notion', '#생성형 AI'];
  const normalizeToolTag = (value) => {
    const name = String(value || '').trim().replace(/^#+/, '').toLocaleLowerCase();
    return toolOptions.find((tool) => tool.slice(1).toLocaleLowerCase() === name) || '';
  };
  const setStatus = (message) => { if (adminStatus) adminStatus.textContent = message; };
  const publishAdminState = () => window.dispatchEvent(new CustomEvent('portfolio:admin-state', { detail: { isAdmin: isAdminUser } }));
  const updateAdminAccess = () => {
    if (authButton) authButton.textContent = currentUser ? '로그아웃' : 'Supabase 로그인';
    if (addButton) addButton.disabled = !isAdminUser;
    if (migrateButton) migrateButton.hidden = !isAdminUser || !legacyProjects.length;
  };
  const checkAdminAccess = async (user) => {
    currentUser = user || null;
    isAdminUser = false;
    updateAdminAccess();
    if (!currentUser || !supabaseClient) { publishAdminState(); return; }
    const { data, error } = await supabaseClient.rpc('is_portfolio_admin');
    isAdminUser = !error && data === true;
    updateAdminAccess();
    publishAdminState();
    if (currentUser && !isAdminUser) setStatus('로그인 계정에 관리자 권한이 없습니다.');
  };
  const fromDatabase = (row, index) => normalizeProject({
    ...row,
    periodStart: row.period_start || '',
    periodEnd: row.period_end || '',
    storagePath: row.storage_path || '',
    pdfUrl: row.pdf_url || '',
    shortformUrl: row.shortform_url || '',
    longformUrl: row.longform_url || '',
    siteUrl: row.site_url || '',
    longformThumb: row.longform_thumb || '',
    longformThumbPath: row.longform_thumb_path || '',
    shortformThumb: row.shortform_thumb || '',
    shortformThumbPath: row.shortform_thumb_path || '',
    pdfThumb: row.pdf_thumb || '',
    pdfThumbPath: row.pdf_thumb_path || '',
    pdfStoragePath: row.pdf_storage_path || '',
    siteThumb: row.site_thumb || '',
    siteThumbPath: row.site_thumb_path || ''
  }, index);
  const toDatabase = (project, index) => ({
    id: project.id,
    type: project.type,
    title: project.title,
    category: project.category,
    label: project.label,
    description: project.description,
    role: project.role || '',
    period_start: project.periodStart || null,
    period_end: project.periodEnd || null,
    tools: project.tools,
    contribution: project.contribution,
    link: project.link,
    source: project.source,
    pdf_url: project.pdfUrl || (project.type === 'pdf' ? project.source || '' : ''),
    shortform_url: project.shortformUrl || '',
    longform_url: project.longformUrl || '',
    site_url: project.siteUrl || '',
    longform_thumb: project.longformThumb || null,
    longform_thumb_path: project.longformThumbPath || null,
    shortform_thumb: project.shortformThumb || null,
    shortform_thumb_path: project.shortformThumbPath || null,
    pdf_thumb: project.pdfThumb || null,
    pdf_thumb_path: project.pdfThumbPath || null,
    pdf_storage_path: project.pdfStoragePath || null,
    site_thumb: project.siteThumb || null,
    site_thumb_path: project.siteThumbPath || null,
    storage_path: project.storagePath || '',
    alt: project.alt,
    segment: project.segment,
    sort_order: index,
    updated_at: new Date().toISOString()
  });
  const safeFilePart = (value) => value.normalize('NFKD').replace(/[^a-zA-Z0-9._-]+/g, '-').replace(/^-+|-+$/g, '').slice(-90) || 'media';
  const uploadAsset = async (file, projectId, scope = 'media') => {
    if (!supabaseClient || !isAdminUser) throw new Error('Supabase 관리자 로그인이 필요합니다.');
    const nonce = window.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const path = `projects/${safeFilePart(projectId)}/${safeFilePart(scope)}-${nonce}-${safeFilePart(file.name)}`;
    const { error } = await supabaseClient.storage.from(STORAGE_BUCKET).upload(path, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: file.type || 'application/octet-stream'
    });
    if (error) throw error;
    const { data } = supabaseClient.storage.from(STORAGE_BUCKET).getPublicUrl(path);
    return { source: data.publicUrl, storagePath: path, mediaName: file.name, mediaMime: file.type || '', ...(file.type === 'application/pdf' ? { pdfUrl: data.publicUrl } : {}) };
  };
  const projectFile = async (project) => {
    if (!project.mediaKey) return null;
    const blob = await getBlob(project.mediaKey);
    if (!blob) throw new Error(`브라우저에 저장된 미디어를 찾을 수 없습니다: ${project.mediaName || project.title}`);
    return new File([blob], project.mediaName || `${project.id}-media`, { type: project.mediaMime || blob.type || 'application/octet-stream' });
  };
  const prepareForCloud = async (project, file = null) => {
    const selected = file || await projectFile(project);
    const upload = selected && selected.type !== 'application/pdf' && selected.name.toLocaleLowerCase().endsWith('.pdf')
      ? new File([selected], selected.name, { type: 'application/pdf' })
      : selected;
    if (!upload) return normalizeProject({ ...project, mediaKey: '' });
    const asset = await uploadAsset(upload, project.id);
    return normalizeProject({ ...project, ...asset, ...(upload.type === 'application/pdf' ? { type: 'pdf', pdfUrl: asset.source } : {}), mediaKey: '' });
  };
  const projectThumbnail = (project) => canonicalCategory(project?.category) === 'projects'
    ? project.longformThumb || project.shortformThumb || project.pdfThumb || project.siteThumb || ''
    : '';
  const projectStoragePaths = (project) => [...new Set([
    project?.storagePath,
    project?.longformThumbPath,
    project?.shortformThumbPath,
    project?.pdfThumbPath,
    project?.pdfStoragePath,
    project?.siteThumbPath
  ].filter(Boolean))];
  const writeProjects = async (items) => {
    if (!supabaseClient || !isAdminUser) throw new Error('Supabase 관리자 로그인이 필요합니다.');
    const { error } = await supabaseClient.from('projects').upsert(items.map(toDatabase), { onConflict: 'id' });
    if (error) throw error;
  };
  const ensureCloudSeeded = async () => {
    if (cloudHasRows) return;
    if (!projects.length) return;
    const prepared = await Promise.all(projects.map((project) => prepareForCloud(project)));
    await writeProjects(prepared);
    cloudHasRows = true;
    legacyProjects = [];
    persist(prepared);
    updateAdminAccess();
  };
  const loadCloudProjects = async ({ initial = false, silent = false } = {}) => {
    if (!supabaseClient) {
      if (!silent) setStatus('Supabase CDN을 불러오지 못했습니다. 네트워크 연결을 확인해 주세요.');
      return false;
    }
    const { data, error } = await supabaseClient.from('projects').select('*').order('sort_order', { ascending: true }).order('created_at', { ascending: true });
    if (error) {
      if (!silent) setStatus('클라우드 설정이 필요합니다. SQL을 실행하면 작업물을 불러옵니다.');
      console.warn('[Archive] Could not load Supabase projects.', error);
      return false;
    }
    const rows = data || [];
    const archiveRows = rows.filter((row) => !String(row.id || '').startsWith(PARIS_CONFIG_PREFIX));
    cloudHasRows = Boolean(archiveRows.length);
    projects = cloudHasRows
      ? archiveRows.map(fromDatabase)
      : (initial && adminMode && legacyProjects.length ? legacyProjects : defaultProjects).map(normalizeProject);
    if (!initial) rebuildCards();
    if (!silent && !cloudHasRows && adminMode && legacyProjects.length) setStatus(`이 브라우저에 기존 작업물 ${legacyProjects.length}개가 있습니다. 로그인 후 클라우드로 옮길 수 있어요.`);
    if (!silent && !cloudHasRows && !legacyProjects.length) setStatus('클라우드가 비어 있어 기본 예시 작업물을 표시합니다.');
    return true;
  };
  const removeCloudAsset = async (path) => {
    if (!path || !supabaseClient || !isAdminUser) return;
    const { error } = await supabaseClient.storage.from(STORAGE_BUCKET).remove([path]);
    if (error) console.warn('[Archive] Could not remove old storage object.', error);
  };
  const safeExternalUrl = (value) => {
    try {
      const url = new URL(value);
      return ['http:', 'https:'].includes(url.protocol) ? url.href : '';
    } catch { return ''; }
  };
  const normalizeParisRow = (row, index) => ({
    index,
    trackNo: Number(row.track_no) || index + 1,
    title: String(row.title || ''),
    subtitle: String(row.subtitle || ''),
    description: String(row.description || ''),
    previewUrl: String(row.preview_url || ''),
    previewStoragePath: String(row.preview_storage_path || ''),
    youtubeUrl: String(row.youtube_url || '')
  });
  const loadParisTracks = async () => {
    if (!supabaseClient) return [];
    const { data, error } = await supabaseClient.from('paris_tracks').select('*').order('track_no', { ascending: true });
    if (!error) return data?.length ? data.map((row, index) => normalizeParisRow(row, index)) : [];
    if (error) console.warn('[Archive] Could not load the Paris tracks table; checking the previous project-based settings.', error);

    // Keep older Paris settings visible until the new dedicated table is populated.
    const legacy = await supabaseClient.from('projects').select('id,title,description,role,link')
      .like('id', `${PARIS_CONFIG_PREFIX}%`);
    if (legacy.error) {
      if (error) throw error;
      throw legacy.error;
    }
    return (legacy.data || []).map((row) => {
      const index = Math.max(0, Number(String(row.id).slice(PARIS_CONFIG_PREFIX.length)) - 1);
      return { index, trackNo: index + 1, title: row.title || '', subtitle: row.role || '', description: row.description || '', youtubeUrl: row.link || '', previewUrl: '', previewStoragePath: '' };
    });
  };
  const publishParisTracks = (items) => window.dispatchEvent(new CustomEvent('portfolio:paris-tracks-loaded', { detail: items }));
  const uploadParisPreview = async (file, index) => {
    if (!supabaseClient || !isAdminUser) throw new Error('Supabase 관리자 로그인이 필요합니다.');
    if (!file || !/\.mp4$/i.test(file.name) || (file.type && file.type !== 'video/mp4')) throw new Error('미리보기 영상은 MP4 파일로 선택해 주세요.');
    const nonce = window.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const path = `paris/tracks/${String(Number(index) + 1).padStart(2, '0')}/${nonce}-${safeFilePart(file.name)}`;
    const { error } = await supabaseClient.storage.from(STORAGE_BUCKET).upload(path, file, {
      cacheControl: '3600', upsert: false, contentType: 'video/mp4'
    });
    if (error) throw error;
    const { data } = supabaseClient.storage.from(STORAGE_BUCKET).getPublicUrl(path);
    return { previewUrl: data.publicUrl, previewStoragePath: path };
  };
  const saveParisTracks = async (items) => {
    if (!supabaseClient || !isAdminUser) throw new Error('Supabase 관리자 로그인이 필요합니다.');
    if (!Array.isArray(items) || items.length !== 3) throw new Error('대표작 3개 트랙을 모두 입력해 주세요.');
    const rows = items.map((item, index) => ({
      track_no: index + 1,
      title: String(item.title || '').trim(),
      subtitle: String(item.subtitle || '').trim(),
      description: String(item.description || '').trim(),
      preview_url: safeExternalUrl(String(item.previewUrl || '').trim()),
      preview_storage_path: String(item.previewStoragePath || '').trim(),
      youtube_url: String(item.youtubeUrl || '').trim(),
      updated_at: new Date().toISOString()
    }));
    if (rows.some((item) => !item.title)) throw new Error('각 대표작의 제목을 입력해 주세요.');
    if (rows.some((item) => item.youtube_url && !window.PortfolioYouTube?.parse(item.youtube_url))) throw new Error('YouTube 링크 형식을 확인해 주세요.');
    if (items.some((item) => item.previewUrl && !safeExternalUrl(String(item.previewUrl)))) throw new Error('미리보기 영상 URL을 확인해 주세요.');
    const { error } = await supabaseClient.from('paris_tracks').upsert(rows, { onConflict: 'track_no' });
    if (error) throw error;
    publishParisTracks(rows.map((row, index) => normalizeParisRow(row, index)));
    return rows;
  };
  const stopPreviews = () => cards.forEach((item) => {
    item.previewRequested = false;
    if (item.video && !item.video.paused) item.video.pause();
    item.element.classList.remove('is-previewing');
  });
  const loadCardMedia = async (item) => {
    if (item.type !== 'video' || !item.video || !item.sourceNode || item.sourceNode.src) return;
    const source = await sourceFor(item.project);
    if (!source || !item.element.isConnected) return;
    item.sourceNode.src = source;
    item.video.load();
  };
  const previewCard = (item) => {
    if (item.type !== 'video' || !item.element.classList.contains('is-active')) return;
    item.previewRequested = true;
    stopPreviews();
    item.previewRequested = true;
    loadCardMedia(item).then(() => {
      if (!item.previewRequested || !item.element.classList.contains('is-active')) return;
      const playWhenReady = () => {
        if (!item.previewRequested || !item.element.classList.contains('is-active')) return;
        const start = Number(item.project.segment) || 0;
        if (Number.isFinite(item.video.duration) && item.video.duration > 0) item.video.currentTime = Math.min(start, Math.max(0, item.video.duration - .25));
        item.video.play().then(() => item.element.classList.add('is-previewing')).catch(() => item.element.classList.remove('is-previewing'));
      };
      if (item.video.readyState < 1) item.video.addEventListener('loadedmetadata', playWhenReady, { once: true });
      else playWhenReady();
    });
  };

  const makeCard = (project, originalIndex) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'swiss-project';
    card.dataset.projectId = project.id;
    card.dataset.type = project.type;
    card.dataset.category = project.category;
    card.setAttribute('aria-pressed', 'false');
    const media = document.createElement('span');
    media.className = 'swiss-project__media';
    const visual = document.createElement('span');
    visual.className = 'swiss-project__visual';
    let video = null;
    let sourceNode = null;
    const representativeThumb = projectThumbnail(project);
    if (representativeThumb || project.type === 'image') {
      const image = document.createElement('img');
      image.className = 'swiss-project__image';
      image.alt = project.alt || project.title;
      image.loading = 'lazy';
      image.decoding = 'async';
      image.addEventListener('load', () => {
        const isLongImage = image.naturalWidth > 0 && image.naturalHeight / image.naturalWidth >= 1.8;
        image.classList.toggle('is-long-image', isLongImage);
        card.classList.toggle('is-long-image', isLongImage);
      });
      visual.append(image);
      if (representativeThumb) image.src = representativeThumb;
      else sourceFor(project).then((source) => { if (source && image.isConnected) image.src = source; });
    } else if (project.type === 'video') {
      video = document.createElement('video');
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      video.preload = 'none';
      video.dataset.previewStart = String(project.segment || 0);
      video.dataset.bgmHold = 'skip';
      video.setAttribute('aria-hidden', 'true');
      sourceNode = document.createElement('source');
      sourceNode.type = project.mediaMime || 'video/mp4';
      video.append(sourceNode);
      visual.append(video);
    } else if (project.type === 'pdf') {
      const documentCard = document.createElement('span');
      documentCard.className = 'swiss-project__document';
      documentCard.setAttribute('aria-hidden', 'true');
      documentCard.innerHTML = '<span class="swiss-project__document-mark">PDF</span><span class="swiss-project__document-lines"><i></i><i></i><i></i></span>';
      visual.append(documentCard);
    }
    const filmMarks = document.createElement('span');
    filmMarks.className = 'swiss-project__film-marks';
    filmMarks.setAttribute('aria-hidden', 'true');
    filmMarks.innerHTML = '<i>01</i><i>02</i><i>03</i>';
    visual.append(filmMarks);
    const number = document.createElement('span');
    number.className = 'swiss-project__number';
    number.textContent = `${pad(originalIndex + 1)} / ${pad(projects.length)}`;
    const play = document.createElement('span');
    play.className = 'swiss-project__play';
    play.textContent = categoryName(project.category);
    const information = document.createElement('span');
    information.className = 'swiss-project__info';
    const title = document.createElement('span');
    title.className = 'swiss-project__title';
    title.textContent = project.title;
    const category = document.createElement('span');
    category.className = 'swiss-project__category';
    category.textContent = project.label || categoryName(project.category);
    information.append(title, category);
    media.append(visual, number, play);
    card.append(media, information);
    card.setAttribute('aria-label', `${pad(originalIndex + 1)} ${project.title}, ${project.type === 'image' ? '2D image' : project.type === 'pdf' ? 'PDF document' : 'video'}, ${categoryName(project.category)}`);
    const item = { element: card, video, sourceNode, project, type: representativeThumb ? 'image' : project.type, originalIndex, previewRequested: false };
    card.addEventListener('mouseenter', () => {
      if (card.classList.contains('is-active')) updateCarousel();
      previewCard(item);
    });
    card.addEventListener('mouseleave', () => {
      item.previewRequested = false;
      if (video && !video.paused) video.pause();
      card.classList.remove('is-previewing');
      if (card.classList.contains('is-active')) updateCarousel();
    });
    card.addEventListener('click', () => {
      if (suppressNextClick) { suppressNextClick = false; return; }
      clearPendingCarouselWheel();
      const index = visibleCards.indexOf(item);
      if (index < 0) return;
      const offset = normalizeDistance(index);
      if (offset === -1) moveTo(activeIndex - 1);
      else if (offset === 1) moveTo(activeIndex + 1);
      else if (offset !== 0) moveTo(index);
      else openDetails(project, card);
    });
    video?.addEventListener('timeupdate', () => {
      const start = Number(project.segment) || 0;
      if (start > 0 && card.classList.contains('is-previewing') && video.currentTime < start * .72 - .35) video.currentTime = Math.min(start, Math.max(0, video.duration - .25));
    });
    return item;
  };

  const renderIndexButtons = () => {
    if (!indexNavigation) return;
    const fragment = document.createDocumentFragment();
    const pageCount = Math.max(1, Math.ceil(visibleCards.length / INDEX_PAGE_SIZE));
    const pageIndex = Math.min(pageCount - 1, Math.floor(activeIndex / INDEX_PAGE_SIZE));
    const pageStart = pageIndex * INDEX_PAGE_SIZE;
    const pageEnd = Math.min(visibleCards.length, pageStart + INDEX_PAGE_SIZE);
    indexButtons = Array(visibleCards.length).fill(null);
    for (let index = pageStart; index < pageEnd; index += 1) {
      const item = visibleCards[index];
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'coverflow-index';
      button.textContent = pad(index + 1);
      button.setAttribute('aria-label', `${pad(index + 1)} ${item.project.title}로 이동`);
      button.setAttribute('aria-pressed', 'false');
      button.addEventListener('click', () => moveTo(index));
      fragment.append(button);
      indexButtons[index] = button;
    }
    indexNavigation.replaceChildren(fragment);
    if (pageCurrentOutput) pageCurrentOutput.textContent = pad(pageIndex + 1);
    if (pageTotalOutput) pageTotalOutput.textContent = pad(pageCount);
    if (pagePrevButton) pagePrevButton.disabled = pageIndex <= 0;
    if (pageNextButton) pageNextButton.disabled = pageIndex >= pageCount - 1;
  };
  const normalizeDistance = (position) => {
    const count = visibleCards.length;
    if (!count) return 0;
    let offset = (position - activeIndex + count) % count;
    if (offset > count / 2) offset -= count;
    return offset;
  };
  const updateCarousel = () => {
    const count = visibleCards.length;
    if (currentOutput) currentOutput.textContent = pad(count ? activeIndex + 1 : 0);
    if (totalOutput) totalOutput.textContent = pad(count);
    if (prevButton) prevButton.disabled = !count;
    if (nextButton) nextButton.disabled = !count;
    const cardWidth = innerWidth <= 768
      ? Math.min(innerWidth * .76, 560, Math.max(0, innerWidth - 40))
      : Math.max(280, Math.min(stage.clientWidth * .38, 540));
    const spacing = cardWidth * .98;
    visibleCards.forEach((item, position) => {
      const offset = normalizeDistance(position);
      const hiddenCard = Math.abs(offset) >= 2;
      const hoveredCenter = offset === 0 && item.element.matches(':hover');
      const depth = hoveredCenter ? 45 : 20;
      const turn = offset < 0 ? 42 : offset > 0 ? -42 : 0;
      const scale = hoveredCenter ? .89 : .84;
      const shift = offset * spacing;
      item.element.style.transform = `translateX(calc(-50% + ${shift}px)) translateY(-50%) translateZ(${depth}px) rotateY(${turn}deg) scale(${scale})`;
      item.element.style.transformOrigin = offset < 0 ? 'right center' : offset > 0 ? 'left center' : 'center center';
      item.element.style.opacity = hiddenCard ? '0' : offset === 0 ? '1' : '.72';
      item.element.style.zIndex = String(hiddenCard ? 1 : offset === 0 ? 20 : 15);
      item.element.style.visibility = hiddenCard ? 'hidden' : 'visible';
      item.element.style.pointerEvents = hiddenCard ? 'none' : 'auto';
      item.element.style.cursor = hiddenCard ? 'default' : 'pointer';
      item.element.inert = hiddenCard;
      item.element.setAttribute('aria-hidden', String(hiddenCard));
      item.element.classList.toggle('is-active', offset === 0);
      item.element.setAttribute('aria-pressed', String(offset === 0));
      const indexButton = indexButtons[position];
      if (indexButton) {
        indexButton.classList.toggle('is-active', offset === 0);
        indexButton.setAttribute('aria-pressed', String(offset === 0));
      }
      if (Math.abs(offset) <= 1 && item.type === 'video') loadCardMedia(item);
      else {
        item.previewRequested = false;
        if (item.video && !item.video.paused) item.video.pause();
        item.element.classList.remove('is-previewing');
      }
    });
    const activeJump = indexButtons[activeIndex];
    if (activeJump && indexNavigation) {
      const left = activeJump.offsetLeft - indexNavigation.offsetLeft;
      const right = left + activeJump.offsetWidth;
      if (left < indexNavigation.scrollLeft || right > indexNavigation.scrollLeft + indexNavigation.clientWidth) {
        indexNavigation.scrollTo({ left: left - (indexNavigation.clientWidth - activeJump.offsetWidth) / 2, behavior: 'smooth' });
      }
    }
  };
  const moveTo = (nextIndex) => {
    if (!visibleCards.length) return;
    clearPendingCarouselWheel();
    stopPreviews();
    activeIndex = (nextIndex + visibleCards.length) % visibleCards.length;
    renderIndexButtons();
    updateCarousel();
    const active = visibleCards[activeIndex];
    if (active?.element.matches(':hover')) previewCard(active);
  };
  const setFilter = (filter) => {
    activeFilter = filter;
    filterButtons.forEach((button) => {
      const selected = button.dataset.archiveFilter === filter;
      button.classList.toggle('is-active', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
    stopPreviews();
    visibleCards = cards.filter((item) => filter === 'all'
      || canonicalCategory(item.project.category) === filter);
    cards.forEach((item) => { item.element.hidden = !visibleCards.includes(item); });
    activeIndex = 0;
    renderIndexButtons();
    updateCarousel();
  };
  const rebuildCards = () => {
    stopPreviews();
    mediaUrls.forEach((url) => URL.revokeObjectURL(url));
    mediaUrls.clear();
    cards = projects.map((project, index) => makeCard(project, index));
    track.replaceChildren(...cards.map((item) => item.element));
    setFilter(activeFilter);
  };

  const field = (labelText, name, input, hint = '') => {
    const wrap = document.createElement('label');
    wrap.className = 'archive-editor-field';
    const label = document.createElement('span');
    label.textContent = labelText;
    input.name = name;
    wrap.append(label, input);
    if (hint) { const small = document.createElement('small'); small.textContent = hint; wrap.append(small); }
    return wrap;
  };
  const closeModal = () => {
    closeLightbox(false);
    if (modalVideo && !modalVideo.paused) modalVideo.pause();
    modalVideo = null;
    clearProjectPreviewUrls();
    if (editorObjectUrl) URL.revokeObjectURL(editorObjectUrl);
    editorObjectUrl = '';
    modal.classList.remove('is-open');
    if (modalCloseTimer) window.clearTimeout(modalCloseTimer);
    modalCloseTimer = window.setTimeout(() => { modal.hidden = true; modalCloseTimer = 0; }, 260);
    modalReturnFocus?.focus?.();
  };
  const showModal = (focusTarget) => {
    if (modalCloseTimer) window.clearTimeout(modalCloseTimer);
    modalReturnFocus = focusTarget || document.activeElement;
    modal.hidden = false;
    requestAnimationFrame(() => {
      modal.classList.add('is-open');
      dialog.focus();
    });
  };
  const openDetails = async (project, focusTarget) => {
    closeLightbox(false);
    stopPreviews();
    clearProjectPreviewUrls();
    modal.dataset.projectId = project.id;
    modalContent.replaceChildren();
    const layout = document.createElement('div');
    layout.className = 'archive-detail-layout';
    const mediaColumn = document.createElement('div');
    mediaColumn.className = 'archive-detail-media-column';
    const media = document.createElement('div');
    media.className = 'archive-detail-media';
    const isSingleVideoCategory = canonicalCategory(project.category) === 'video';
    const isProjectsCategory = canonicalCategory(project.category) === 'projects';
    let imageHint = null;
    let pdfLink = null;
    let activeViewerKey = 'main';
    const copy = document.createElement('div');
    copy.className = 'archive-detail-copy';
    const isAiFilm = canonicalCategory(project.category) === 'ai-film';
    const header = document.createElement('header');
    header.className = 'archive-detail-heading';
    const number = document.createElement('p');
    number.className = 'archive-detail-kicker';
    number.textContent = `${pad(projects.indexOf(project) + 1)} / ${pad(projects.length)}`;
    const badge = document.createElement('span');
    badge.className = 'archive-detail-category';
    badge.textContent = categoryName(project.category);
    const title = document.createElement('h2');
    title.id = 'archiveModalTitle';
    title.textContent = project.title;
    header.append(number, badge, title);

    const specBox = document.createElement('div');
    specBox.className = 'archive-detail-spec-box';
    const facts = document.createElement('div');
    facts.className = 'archive-detail-facts';
    const periodFact = document.createElement('div'); periodFact.className = 'archive-detail-fact';
    const periodTerm = document.createElement('span'); periodTerm.textContent = 'PERIOD';
    const periodValue = document.createElement('p'); periodValue.textContent = project.periodStart || project.periodEnd ? `${project.periodStart || '—'}  —  ${project.periodEnd || '—'}` : '—';
    periodFact.append(periodTerm, periodValue);
    const roleFact = document.createElement('div'); roleFact.className = 'archive-detail-fact';
    const roleTerm = document.createElement('span'); roleTerm.textContent = isAiFilm ? 'AI WORKFLOW' : 'ROLE';
    const roleValue = document.createElement('p'); roleValue.textContent = project.role || '—';
    roleFact.append(roleTerm, roleValue);
    facts.append(periodFact, roleFact);
    const contribution = document.createElement('div');
    contribution.className = 'archive-detail-contribution';
    const contributionLabel = document.createElement('span'); contributionLabel.textContent = 'CONTRIBUTION';
    const contributionValue = document.createElement('strong'); contributionValue.textContent = `${project.contribution}%`;
    const contributionTrack = document.createElement('span'); contributionTrack.className = 'archive-detail-contribution__track';
    const contributionFill = document.createElement('span'); contributionFill.className = 'archive-detail-contribution__fill';
    contributionFill.style.setProperty('--contribution-value', `${project.contribution}%`);
    contributionTrack.append(contributionFill);
    contribution.append(contributionLabel, contributionTrack, contributionValue);
    specBox.append(facts, contribution);

    const descriptionBlock = document.createElement('div');
    descriptionBlock.className = 'archive-detail-description-block';
    const descriptionLabel = document.createElement('p');
    descriptionLabel.className = 'archive-detail-section-label';
    descriptionLabel.textContent = isAiFilm ? 'CREATIVE & AI DIRECTION' : 'PROJECT DESCRIPTION';
    const description = document.createElement('p');
    description.className = 'archive-detail-description';
    description.textContent = project.description || '작업 설명이 아직 등록되지 않았습니다.';
    descriptionBlock.append(descriptionLabel, description);
    const toolsBlock = document.createElement('div');
    toolsBlock.className = 'archive-detail-tools';
    const toolsLabel = document.createElement('p'); toolsLabel.className = 'archive-detail-section-label'; toolsLabel.textContent = 'TOOLS';
    const toolsValue = document.createElement('div');
    toolsValue.className = 'archive-tool-tags';
    (project.tools.length ? project.tools : ['—']).forEach((tool) => {
      const tag = document.createElement('span');
      tag.textContent = tool === '—' ? tool : normalizeToolTag(tool) || `#${String(tool).replace(/^#+/, '')}`;
      toolsValue.append(tag);
    });
    toolsBlock.append(toolsLabel, toolsValue);
    copy.append(header, specBox, descriptionBlock, toolsBlock);
    const linkUrl = safeExternalUrl(project.link);
    const youtubeLink = window.PortfolioYouTube?.parse(project.link) || null;
    if (linkUrl && !youtubeLink && !isProjectsCategory) {
      const link = document.createElement('a');
      link.className = 'archive-detail-link';
      link.href = linkUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = '작업물 링크 열기 ↗';
      copy.append(link);
    }
    if (adminMode && isAdminUser) {
      const actions = document.createElement('div');
      actions.className = 'archive-detail-admin-actions';
      const edit = document.createElement('button'); edit.type = 'button'; edit.textContent = '수정';
      edit.addEventListener('click', () => renderEditor(project));
      const remove = document.createElement('button'); remove.type = 'button'; remove.textContent = '삭제';
      remove.addEventListener('click', () => deleteProject(project));
      actions.append(edit, remove); copy.append(actions);
    }
    const supplemental = [
      ...(youtubeLink ? [['youtube', 'PROJECT LINK · YOUTUBE', project.link]] : []),
      ['shortform', '02. 숏폼 영상', project.shortformUrl],
      ['longform', '03. 롱폼 영상', project.longformUrl],
      ['website', '04. 웹사이트', project.siteUrl]
    ].map(([key, label, value]) => ({ key, label, url: safeExternalUrl(value), youtube: window.PortfolioYouTube?.parse(value) || null }))
      .filter((item) => item.url);
    const projectOutputItems = [
      { key: 'longform', label: 'LONGFORM', action: 'WATCH ↗', thumb: project.longformThumb, url: safeExternalUrl(project.longformUrl), youtube: window.PortfolioYouTube?.parse(project.longformUrl) },
      { key: 'shortform', label: 'SHORTFORM', action: 'WATCH ↗', thumb: project.shortformThumb, url: safeExternalUrl(project.shortformUrl), youtube: window.PortfolioYouTube?.parse(project.shortformUrl) },
      { key: 'pdf', label: 'PPT / PDF', action: 'OPEN PDF ↗', thumb: project.pdfThumb, url: safeExternalUrl(project.pdfUrl || (project.type === 'pdf' ? project.source : '')) },
      { key: 'website', label: 'WEBSITE', action: 'VISIT SITE ↗', thumb: project.siteThumb, url: safeExternalUrl(project.siteUrl) }
    ].filter((item) => item.thumb);
    const createYouTubeThumbnailCard = (item) => {
      const frame = document.createElement('div');
      frame.className = 'archive-detail-youtube-frame';
      const link = document.createElement('a');
      link.className = 'archive-detail-youtube-card';
      link.href = item.youtube.watchUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.setAttribute('aria-label', `${project.title} · YouTube에서 보기`);
      const image = document.createElement('img');
      image.className = 'archive-detail-youtube-thumbnail';
      image.alt = `${project.title} YouTube 썸네일`;
      image.loading = 'eager';
      image.decoding = 'async';
      const thumbnailUrls = ['maxresdefault.jpg', 'sddefault.jpg', 'hqdefault.jpg', 'mqdefault.jpg']
        .map((name) => `https://i.ytimg.com/vi/${item.youtube.id}/${name}`);
      let fallbackIndex = 0;
      let customThumbnail = false;
      const useYoutubeFallback = () => {
        customThumbnail = false;
        fallbackIndex = 0;
        image.classList.remove('is-missing');
        image.src = thumbnailUrls[fallbackIndex];
      };
      image.addEventListener('error', () => {
        if (customThumbnail) { useYoutubeFallback(); return; }
        fallbackIndex += 1;
        if (fallbackIndex < thumbnailUrls.length) image.src = thumbnailUrls[fallbackIndex];
        else image.classList.add('is-missing');
      });
      image.src = thumbnailUrls[0];
      if (project.type === 'image' || String(project.mediaMime || '').startsWith('image/')) {
        sourceFor(project).then((source) => {
          if (!source || !link.isConnected) return;
          customThumbnail = true;
          image.classList.remove('is-missing');
          image.src = source;
        });
      }
      const action = document.createElement('span');
      action.className = 'archive-detail-youtube-watch';
      const playIcon = document.createElement('span'); playIcon.setAttribute('aria-hidden', 'true'); playIcon.textContent = '▶';
      const actionLabel = document.createElement('span'); actionLabel.textContent = 'WATCH ON YOUTUBE';
      action.append(playIcon, actionLabel);
      link.append(image, action);
      frame.append(link);
      return frame;
    };
    let directYoutubeItem = null;
    if (isProjectsCategory && projectOutputItems.length) {
      const grid = document.createElement('div');
      grid.className = 'archive-project-output-grid';
      grid.dataset.count = String(projectOutputItems.length);
      projectOutputItems.forEach((item) => {
        const card = item.url ? document.createElement('a') : document.createElement('div');
        card.className = 'archive-project-output-card';
        if (item.url) {
          card.href = item.youtube?.watchUrl || item.url;
          card.target = '_blank';
          card.rel = 'noopener noreferrer';
          card.setAttribute('aria-label', `${item.label} · ${item.action}`);
        } else {
          card.classList.add('is-unavailable');
          card.setAttribute('aria-label', `${item.label} 링크가 등록되지 않았습니다.`);
        }
        const image = document.createElement('img');
        image.className = 'archive-project-output-card__image';
        image.src = item.thumb;
        image.alt = `${project.title} ${item.label} 미리보기`;
        image.loading = 'eager';
        image.decoding = 'async';
        const badge = document.createElement('span');
        badge.className = 'archive-project-output-card__badge';
        badge.textContent = item.label;
        const action = document.createElement('span');
        action.className = 'archive-project-output-card__action';
        action.textContent = item.url ? item.action : 'LINK NOT SET';
        card.append(image, badge, action);
        grid.append(card);
      });
      mediaColumn.append(grid);
    } else if (isSingleVideoCategory) {
      const firstYoutube = supplemental.find((item) => item.youtube);
      if (firstYoutube) {
        directYoutubeItem = firstYoutube;
        const viewer = document.createElement('div'); viewer.className = 'archive-detail-viewer archive-detail-viewer--single';
        const pane = document.createElement('div'); pane.className = 'archive-detail-viewer-pane'; pane.dataset.viewer = 'main';
        pane.append(createYouTubeThumbnailCard(firstYoutube));
        viewer.append(pane);
        mediaColumn.append(viewer);
      } else mediaColumn.append(media);
    } else if (supplemental.length) {
      const viewer = document.createElement('div'); viewer.className = 'archive-detail-viewer';
      const tabs = document.createElement('nav'); tabs.className = 'archive-detail-viewer-tabs'; tabs.setAttribute('aria-label', '프로젝트 결과물');
      const pane = document.createElement('div'); pane.className = 'archive-detail-viewer-pane';
      const tabItems = [{ key: 'main', label: '01. 썸네일 / 기획서' }, ...supplemental];
      const activateViewerTab = (key) => {
        activeViewerKey = key;
        if (imageHint) imageHint.hidden = key !== 'main';
        if (pdfLink) pdfLink.hidden = key !== 'main';
        tabs.querySelectorAll('button').forEach((button) => {
          const selected = button.dataset.viewerTab === key;
          button.classList.toggle('is-active', selected);
          button.setAttribute('aria-pressed', String(selected));
        });
        pane.replaceChildren();
        pane.dataset.viewer = key;
        if (key === 'main') {
          mediaColumn.classList.remove('is-long-image');
          pane.append(media);
          if (project.type === 'image' && media.querySelector('img')) {
            const image = media.querySelector('img');
            const hint = mediaColumn.querySelector('.archive-detail-image-hint');
            if (image.dataset.longImage === 'true') mediaColumn.classList.add('is-long-image');
            if (hint && image.dataset.longImage === 'true') hint.textContent = '스크롤하여 상세페이지를 확인하고, 클릭 시 큰 화면으로 감상할 수 있습니다.';
          }
          return;
        }
        const item = supplemental.find((entry) => entry.key === key);
        if (!item) return;
        if (item.youtube) {
          pane.append(createYouTubeThumbnailCard(item));
          return;
        }
        const card = document.createElement('div'); card.className = 'archive-detail-external-card';
        const label = document.createElement('span'); label.textContent = item.label;
        const host = document.createElement('small'); host.textContent = new URL(item.url).hostname.replace(/^www\./, '');
        const anchor = document.createElement('a'); anchor.href = item.url; anchor.target = '_blank'; anchor.rel = 'noopener noreferrer'; anchor.textContent = '새 탭에서 열기 ↗';
        card.append(label, host, anchor); pane.append(card);
      };
      tabItems.forEach((item) => {
        const button = document.createElement('button'); button.type = 'button'; button.dataset.viewerTab = item.key; button.textContent = item.label;
        button.setAttribute('aria-pressed', 'false'); button.addEventListener('click', () => activateViewerTab(item.key)); tabs.append(button);
      });
      viewer.append(tabs, pane); mediaColumn.append(viewer);
      const firstYoutube = supplemental.find((item) => item.youtube);
      activateViewerTab(firstYoutube?.key || 'main');
    } else mediaColumn.append(media);
    layout.append(mediaColumn, copy);
    modalContent.append(layout);
    showModal(focusTarget);
    requestAnimationFrame(() => contribution.classList.add('is-visible'));
    if (isProjectsCategory && projectOutputItems.length) {
      // PROJECTS category renders its registered outcome thumbnails as a dedicated grid.
    } else if (directYoutubeItem) {
      // VIDEO projects use the linked YouTube thumbnail card as their main view, without tabs.
    } else if (project.type === 'pdf') {
      const source = safeExternalUrl(project.pdfUrl || project.source);
      if (source && !modal.hidden && modal.dataset.projectId === project.id) {
        const frame = document.createElement('iframe'); frame.className = 'archive-detail-pdf'; frame.src = source; frame.title = `${project.title} PDF`; frame.loading = 'lazy';
        frame.setAttribute('allow', 'fullscreen'); media.append(frame);
        pdfLink = document.createElement('a'); pdfLink.className = 'archive-detail-pdf-link'; pdfLink.href = source; pdfLink.target = '_blank'; pdfLink.rel = 'noopener noreferrer'; pdfLink.textContent = '새 창에서 PDF 크게 보기 ↗';
        pdfLink.hidden = activeViewerKey !== 'main';
        mediaColumn.append(pdfLink);
      } else media.textContent = 'PDF 파일을 찾을 수 없습니다.';
    } else if (project.type === 'video') {
      const video = document.createElement('video');
      video.className = 'archive-detail-video';
      video.controls = true;
      video.playsInline = true;
      video.preload = 'metadata';
      modalVideo = video;
      const source = await sourceFor(project);
      if (source && !modal.hidden && modal.dataset.projectId === project.id) { video.src = source; media.append(video); }
      else media.textContent = '미리보기 파일을 찾을 수 없습니다.';
    } else {
      const image = document.createElement('img');
      image.className = 'archive-detail-image';
      image.alt = project.alt || project.title;
      image.tabIndex = 0;
      image.setAttribute('role', 'button');
      image.setAttribute('aria-label', `${project.title} 원본 크게 보기`);
      image.dataset.longImage = 'false';
      const source = await sourceFor(project);
      if (source && !modal.hidden && modal.dataset.projectId === project.id) {
        image.classList.add('is-zoomable');
        imageHint = document.createElement('p');
        imageHint.className = 'archive-detail-image-hint';
        imageHint.textContent = '썸네일 클릭 시 원본 크기의 작품을 감상하실 수 있습니다.';
        mediaColumn.append(imageHint);
        imageHint.hidden = activeViewerKey !== 'main';
        const updateImageMode = () => {
          const isLongImage = image.naturalWidth > 0 && image.naturalHeight / image.naturalWidth >= 1.8;
          image.dataset.longImage = String(isLongImage);
          mediaColumn.classList.toggle('is-long-image', isLongImage);
          imageHint.textContent = isLongImage
            ? '스크롤하여 상세페이지를 확인하고, 클릭 시 큰 화면으로 감상할 수 있습니다.'
            : '썸네일 클릭 시 원본 크기의 작품을 감상하실 수 있습니다.';
        };
        image.addEventListener('load', updateImageMode);
        const showOriginal = () => openLightbox(source, image.alt, image, image.dataset.longImage === 'true');
        image.addEventListener('click', showOriginal);
        image.addEventListener('keydown', (event) => {
          if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); showOriginal(); }
        });
        media.append(image);
        image.src = source;
        if (image.complete && image.naturalWidth) updateImageMode();
      }
      else media.textContent = '미리보기 파일을 찾을 수 없습니다.';
    }
  };

  const renderEditor = (existing = null) => {
    if (modalVideo && !modalVideo.paused) modalVideo.pause();
    modalVideo = null;
    clearProjectPreviewUrls();
    modalContent.replaceChildren();
    const form = document.createElement('form');
    form.className = 'archive-editor-form';
    form.noValidate = false;
    const heading = document.createElement('div');
    heading.className = 'archive-editor-heading';
    const eyebrow = document.createElement('p'); eyebrow.className = 'archive-detail-kicker'; eyebrow.textContent = existing ? 'EDIT PROJECT' : 'NEW PROJECT';
    const title = document.createElement('h2'); title.id = 'archiveModalTitle'; title.textContent = existing ? existing.title : '작업물 추가';
    heading.append(eyebrow, title);
    const grid = document.createElement('div'); grid.className = 'archive-editor-grid';
    const titleInput = document.createElement('input'); titleInput.type = 'text'; titleInput.required = true; titleInput.maxLength = 90; titleInput.value = existing?.title || '';
    const descriptionInput = document.createElement('textarea'); descriptionInput.rows = 3; descriptionInput.maxLength = 500; descriptionInput.value = existing?.description || '';
    const roleInput = document.createElement('input'); roleInput.type = 'text'; roleInput.maxLength = 160; roleInput.placeholder = '기획 · 디자인 · 편집'; roleInput.value = existing?.role || '';
    const categoryInput = document.createElement('select');
    [['2d-design', '2D / DETAIL'], ['video', 'VIDEO'], ['ai-film', 'AI FILM'], ['projects', 'PROJECTS']].forEach(([value, label]) => { const option = document.createElement('option'); option.value = value; option.textContent = label; categoryInput.append(option); });
    categoryInput.value = canonicalCategory(existing?.category || 'projects');
    const roleLabelText = document.createElement('span');
    roleLabelText.textContent = categoryInput.value === 'ai-film' ? 'AI WORKFLOW / MODELS · 사용 AI 모델 및 파이프라인' : 'ROLE · 담당 역할';
    const roleField = field('ROLE · 담당 역할', 'role', roleInput);
    roleField.querySelector('span').replaceWith(roleLabelText);
    const updateRoleLabel = () => {
      roleLabelText.textContent = categoryInput.value === 'ai-film' ? 'AI WORKFLOW / MODELS · 사용 AI 모델 및 파이프라인' : 'ROLE · 담당 역할';
      roleInput.placeholder = categoryInput.value === 'ai-film' ? 'Midjourney · Sora · Runway · Premiere Pro' : '기획 · 디자인 · 편집';
    };
    categoryInput.addEventListener('change', updateRoleLabel);
    const typeInput = document.createElement('select');
    [['video', 'VIDEO'], ['image', 'IMAGE / POSTER'], ['pdf', 'PDF / PLAN']].forEach(([value, label]) => { const option = document.createElement('option'); option.value = value; option.textContent = label; typeInput.append(option); });
    typeInput.value = existing?.type || 'image';
    const sourceInput = document.createElement('input'); sourceInput.type = 'text'; sourceInput.placeholder = './assets/project-image.jpg 또는 https://...'; sourceInput.value = existing?.mediaKey ? `로컬 업로드 · ${existing.mediaName}` : existing?.storagePath ? `Supabase Storage · ${existing.mediaName || '업로드 파일'}` : existing?.source || '';
    const fileInput = document.createElement('input'); fileInput.type = 'file'; fileInput.accept = 'image/*,video/*,.pdf,application/pdf';
    const fileLabel = field('미디어 파일 업로드', 'mediaFile', fileInput, '이미지·영상·PDF를 Supabase Storage에 업로드합니다.');
    const mediaPreview = document.createElement('div'); mediaPreview.className = 'archive-editor-preview';
    const typeField = field('MEDIA TYPE', 'type', typeInput);
    const sourceField = field('MEDIA PATH', 'source', sourceInput);
    const uploadName = document.createElement('span'); uploadName.className = 'archive-editor-upload-name'; uploadName.textContent = existing?.mediaName || '';
    fileLabel.append(uploadName);
    const periodStart = document.createElement('input'); periodStart.type = 'date'; periodStart.value = existing?.periodStart || '';
    const periodEnd = document.createElement('input'); periodEnd.type = 'date'; periodEnd.value = existing?.periodEnd || '';
    const contribution = document.createElement('input'); contribution.type = 'range'; contribution.min = '0'; contribution.max = '100'; contribution.step = '5'; contribution.value = String(existing?.contribution ?? 100);
    const contributionValue = document.createElement('output'); contributionValue.className = 'archive-contribution-output'; contributionValue.value = `${contribution.value}%`; contributionValue.textContent = `${contribution.value}%`;
    contribution.addEventListener('input', () => { contributionValue.value = `${contribution.value}%`; contributionValue.textContent = `${contribution.value}%`; });
    const contributionField = field('CONTRIBUTION · 기여도', 'contribution', contribution, '0%부터 100%까지 5% 단위로 설정합니다.');
    contributionField.append(contributionValue);
    const selectedTools = new Set((existing?.tools || []).map(normalizeToolTag).filter(Boolean));
    const toolsField = document.createElement('div'); toolsField.className = 'archive-editor-field'; toolsField.dataset.field = 'tools';
    const toolsLabel = document.createElement('span'); toolsLabel.id = 'archive-tools-label'; toolsLabel.textContent = 'TOOLS · 작업 프로그램';
    const toolsPicker = document.createElement('div'); toolsPicker.className = 'archive-tool-picker';
    toolsPicker.setAttribute('role', 'group'); toolsPicker.setAttribute('aria-labelledby', toolsLabel.id);
    toolOptions.forEach((tool) => {
      const button = document.createElement('button');
      button.type = 'button'; button.className = 'archive-tool-option'; button.textContent = tool;
      button.setAttribute('aria-pressed', String(selectedTools.has(tool)));
      if (selectedTools.has(tool)) button.classList.add('is-selected');
      button.addEventListener('click', () => {
        if (selectedTools.has(tool)) selectedTools.delete(tool); else selectedTools.add(tool);
        const selected = selectedTools.has(tool);
        button.classList.toggle('is-selected', selected);
        button.setAttribute('aria-pressed', String(selected));
      });
      toolsPicker.append(button);
    });
    const toolsHint = document.createElement('small'); toolsHint.textContent = '복수 선택할 수 있습니다.';
    toolsField.append(toolsLabel, toolsPicker, toolsHint);
    const linkInput = document.createElement('input'); linkInput.type = 'url'; linkInput.placeholder = 'https://'; linkInput.value = existing?.link || '';
    const shortformInput = document.createElement('input'); shortformInput.type = 'url'; shortformInput.placeholder = 'https://youtube.com/shorts/...'; shortformInput.value = existing?.shortformUrl || '';
    const longformInput = document.createElement('input'); longformInput.type = 'url'; longformInput.placeholder = 'https://youtube.com/watch?...'; longformInput.value = existing?.longformUrl || '';
    const siteInput = document.createElement('input'); siteInput.type = 'url'; siteInput.placeholder = 'https://'; siteInput.value = existing?.siteUrl || '';
    const projectOutputs = document.createElement('section');
    projectOutputs.className = 'archive-project-output-editor';
    projectOutputs.setAttribute('aria-label', 'PROJECTS 결과물 등록');
    const projectOutputStates = [];
    const projectOutputDefinitions = [
      { key: 'longform', title: '01. 롱폼 영상 · LONGFORM', thumbKey: 'longformThumb', thumbPathKey: 'longformThumbPath', urlKey: 'longformUrl', urlLabel: 'YOUTUBE URL' },
      { key: 'shortform', title: '02. 숏폼 영상 · SHORTFORM', thumbKey: 'shortformThumb', thumbPathKey: 'shortformThumbPath', urlKey: 'shortformUrl', urlLabel: 'YOUTUBE URL' },
      { key: 'pdf', title: '03. 기획서 PPT · PDF', thumbKey: 'pdfThumb', thumbPathKey: 'pdfThumbPath', pdfPathKey: 'pdfStoragePath', pdfUrlKey: 'pdfUrl' },
      { key: 'website', title: '04. 홈페이지 · WEBSITE', thumbKey: 'siteThumb', thumbPathKey: 'siteThumbPath', urlKey: 'siteUrl', urlLabel: 'WEBSITE URL' }
    ];
    projectOutputDefinitions.forEach((definition) => {
      const block = document.createElement('fieldset');
      block.className = 'archive-project-output-editor__block';
      const legend = document.createElement('legend'); legend.textContent = definition.title;
      const thumbInput = document.createElement('input'); thumbInput.type = 'file'; thumbInput.accept = 'image/*';
      const thumbField = field('THUMBNAIL IMAGE', `${definition.key}Thumbnail`, thumbInput, '이미지 파일을 선택하면 Supabase Storage에 업로드됩니다.');
      const thumbPreview = document.createElement('div'); thumbPreview.className = 'archive-project-output-editor__preview';
      const thumbName = document.createElement('small'); thumbName.className = 'archive-project-output-editor__filename';
      let selectedThumb = null;
      let previewUrl = '';
      const renderThumbPreview = (url) => {
        thumbPreview.replaceChildren();
        if (!url) { thumbPreview.textContent = '썸네일 미리보기'; return; }
        const previewImage = document.createElement('img'); previewImage.src = url; previewImage.alt = `${definition.title} 썸네일 미리보기`; thumbPreview.append(previewImage);
      };
      renderThumbPreview(existing?.[definition.thumbKey] || '');
      thumbInput.addEventListener('change', () => {
        selectedThumb = thumbInput.files?.[0] || null;
        if (previewUrl) { URL.revokeObjectURL(previewUrl); projectPreviewUrls.delete(previewUrl); }
        previewUrl = selectedThumb ? URL.createObjectURL(selectedThumb) : '';
        if (previewUrl) projectPreviewUrls.add(previewUrl);
        thumbName.textContent = selectedThumb?.name || '';
        renderThumbPreview(previewUrl || existing?.[definition.thumbKey] || '');
      });
      block.append(legend, thumbField, thumbPreview, thumbName);
      if (definition.urlKey) {
        const outputUrlInput = document.createElement('input');
        outputUrlInput.type = 'url';
        outputUrlInput.placeholder = definition.key === 'website' ? 'https://' : 'https://youtube.com/watch?...';
        outputUrlInput.value = existing?.[definition.urlKey] || '';
        block.append(field(definition.urlLabel, `${definition.key}Url`, outputUrlInput));
        projectOutputStates.push({ ...definition, thumbInput, getSelectedThumb: () => selectedThumb, urlInput: outputUrlInput });
      } else {
        const pdfInput = document.createElement('input'); pdfInput.type = 'file'; pdfInput.accept = '.pdf,application/pdf';
        const pdfField = field('PDF FILE', 'projectPdfFile', pdfInput, 'PDF 원본 파일을 Supabase Storage에 업로드합니다.');
        const pdfName = document.createElement('small'); pdfName.className = 'archive-project-output-editor__filename';
        pdfName.textContent = existing?.pdfStoragePath ? existing.pdfStoragePath.split('/').pop() : existing?.pdfUrl ? '등록된 PDF 파일' : '';
        pdfInput.addEventListener('change', () => { pdfName.textContent = pdfInput.files?.[0]?.name || (existing?.pdfUrl ? '등록된 PDF 파일' : ''); });
        block.append(pdfField, pdfName);
        projectOutputStates.push({ ...definition, thumbInput, getSelectedThumb: () => selectedThumb, pdfInput, getSelectedPdf: () => pdfInput.files?.[0] || null });
        projectOutputs.append(block);
        return;
      }
      projectOutputs.append(block);
    });
    const projectOutputsHint = document.createElement('p');
    projectOutputsHint.className = 'archive-project-output-editor__hint';
    projectOutputsHint.textContent = '캐러셀 대표 썸네일은 롱폼 → 숏폼 → PDF → 홈페이지 순서에서 첫 등록 이미지가 사용됩니다.';
    projectOutputs.append(projectOutputsHint);
    const linkField = field('PROJECT LINK', 'link', linkInput);
    const shortformField = field('SHORTFORM VIDEO URL', 'shortformUrl', shortformInput);
    const longformField = field('LONGFORM VIDEO URL', 'longformUrl', longformInput);
    const siteField = field('PROJECT WEBSITE URL', 'siteUrl', siteInput);
    const updateProjectCategoryFields = () => {
      const isProjects = canonicalCategory(categoryInput.value) === 'projects';
      [typeField, sourceField, fileLabel, mediaPreview, linkField, shortformField, longformField, siteField].forEach((element) => { element.hidden = isProjects; });
      [linkInput, shortformInput, longformInput, siteInput].forEach((input) => { input.disabled = isProjects; });
      projectOutputStates.forEach((output) => {
        [output.thumbInput, output.urlInput, output.pdfInput].filter(Boolean).forEach((input) => { input.disabled = !isProjects; });
      });
      projectOutputs.hidden = !isProjects;
    };
    categoryInput.addEventListener('change', updateProjectCategoryFields);
    grid.append(
      field('TITLE', 'title', titleInput), field('CATEGORY', 'category', categoryInput),
      typeField, sourceField, fileLabel, mediaPreview, projectOutputs,
      field('START DATE', 'periodStart', periodStart), field('END DATE', 'periodEnd', periodEnd),
      roleField, contributionField, field('DESCRIPTION', 'description', descriptionInput), toolsField,
      linkField, shortformField, longformField, siteField
    );
    const actions = document.createElement('div'); actions.className = 'archive-editor-actions';
    const cancel = document.createElement('button'); cancel.type = 'button'; cancel.textContent = existing ? '상세로 돌아가기' : '취소';
    cancel.addEventListener('click', () => existing ? openDetails(existing, cancel) : closeModal());
    const save = document.createElement('button'); save.type = 'submit'; save.textContent = '저장';
    actions.append(cancel, save);
    const error = document.createElement('p'); error.className = 'archive-editor-error'; error.setAttribute('role', 'alert');
    form.append(heading, grid, error, actions);
    modalContent.append(form);
    updateProjectCategoryFields();

    let selectedFile = null;
    fileInput.addEventListener('change', () => {
      selectedFile = fileInput.files?.[0] || null;
      if (!selectedFile) return;
      if (editorObjectUrl) URL.revokeObjectURL(editorObjectUrl);
      editorObjectUrl = URL.createObjectURL(selectedFile);
      uploadName.textContent = selectedFile.name;
      sourceInput.value = `로컬 업로드 · ${selectedFile.name}`;
      typeInput.value = selectedFile.type.startsWith('video/') ? 'video' : selectedFile.type === 'application/pdf' || selectedFile.name.toLocaleLowerCase().endsWith('.pdf') ? 'pdf' : 'image';
      mediaPreview.replaceChildren();
      if (selectedFile.type.startsWith('video/')) {
        const preview = document.createElement('video'); preview.src = editorObjectUrl; preview.muted = true; preview.controls = true; preview.playsInline = true; mediaPreview.append(preview);
      } else if (typeInput.value === 'pdf') {
        const preview = document.createElement('div'); preview.className = 'archive-editor-pdf-preview'; preview.textContent = `PDF · ${selectedFile.name}`; mediaPreview.append(preview);
      } else {
        const preview = document.createElement('img'); preview.src = editorObjectUrl; preview.alt = '선택한 작업물 미리보기'; mediaPreview.append(preview);
      }
    });
    if (existing) sourceFor(existing).then((source) => {
      if (!source || selectedFile || !modalContent.contains(mediaPreview)) return;
      mediaPreview.replaceChildren();
      if (existing.type === 'video') { const preview = document.createElement('video'); preview.src = source; preview.muted = true; preview.controls = true; preview.playsInline = true; mediaPreview.append(preview); }
      else if (existing.type === 'pdf') { const preview = document.createElement('div'); preview.className = 'archive-editor-pdf-preview'; preview.textContent = `PDF · ${existing.mediaName || existing.title}`; mediaPreview.append(preview); }
      else { const preview = document.createElement('img'); preview.src = source; preview.alt = existing.title; mediaPreview.append(preview); }
    });

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      error.textContent = '';
      if (!isAdminUser) { error.textContent = 'Supabase 관리자 로그인을 먼저 해주세요.'; return; }
      if (!titleInput.value.trim()) { titleInput.focus(); error.textContent = '제목을 입력해 주세요.'; return; }
      if (periodStart.value && periodEnd.value && periodEnd.value < periodStart.value) { error.textContent = '종료일은 시작일 이후로 선택해 주세요.'; return; }
      save.disabled = true;
      const uploadedPaths = [];
      try {
        await ensureCloudSeeded();
        const currentExisting = existing ? projects.find((project) => project.id === existing.id) || existing : null;
        const isProjectCategory = canonicalCategory(categoryInput.value) === 'projects';
        const genericSelectedFile = isProjectCategory ? null : selectedFile;
        const enteredSource = sourceInput.value.trim();
        const keepOldLocalUpload = !genericSelectedFile && currentExisting?.mediaKey && enteredSource === `로컬 업로드 · ${currentExisting.mediaName}`;
        const cloudUploadLabel = `Supabase Storage · ${currentExisting?.mediaName || '업로드 파일'}`;
        const keepOldCloudUpload = !genericSelectedFile && currentExisting?.storagePath
          && [cloudUploadLabel, `로컬 업로드 · ${currentExisting.mediaName}`].includes(enteredSource);
        const next = normalizeProject({
          ...(currentExisting || {}),
          id: currentExisting?.id || `project-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          title: titleInput.value.trim(), description: descriptionInput.value.trim(),
          role: roleInput.value.trim(),
          category: categoryInput.value, type: isProjectCategory ? currentExisting?.type || 'image' : typeInput.value,
          label: `${categoryName(categoryInput.value)} · ${isProjectCategory ? 'PROJECT' : typeInput.value === 'image' ? 'IMAGE' : typeInput.value === 'pdf' ? 'PDF' : 'MOTION'}`,
          periodStart: periodStart.value, periodEnd: periodEnd.value,
          contribution: Number(contribution.value),
          tools: toolOptions.filter((tool) => selectedTools.has(tool)),
          link: linkInput.value.trim(),
          shortformUrl: shortformInput.value.trim(), longformUrl: longformInput.value.trim(), siteUrl: siteInput.value.trim(),
          pdfUrl: isProjectCategory ? currentExisting?.pdfUrl || '' : typeInput.value === 'pdf' ? currentExisting?.pdfUrl || currentExisting?.source || '' : '',
          source: isProjectCategory ? currentExisting?.source || '' : genericSelectedFile || keepOldLocalUpload ? '' : keepOldCloudUpload ? currentExisting.source : enteredSource,
          storagePath: isProjectCategory ? currentExisting?.storagePath || '' : keepOldCloudUpload ? currentExisting.storagePath : '',
          mediaKey: isProjectCategory ? currentExisting?.mediaKey || '' : genericSelectedFile ? '' : keepOldLocalUpload ? currentExisting.mediaKey : '',
          mediaName: isProjectCategory ? currentExisting?.mediaName || '' : genericSelectedFile ? genericSelectedFile.name : keepOldLocalUpload || keepOldCloudUpload ? currentExisting.mediaName : '',
          mediaMime: isProjectCategory ? currentExisting?.mediaMime || '' : genericSelectedFile ? genericSelectedFile.type : currentExisting?.mediaMime || '',
          segment: currentExisting?.segment || 0
        }, projects.length);
        let prepared = await prepareForCloud(next, genericSelectedFile);
        const oldPaths = new Set(projectStoragePaths(currentExisting));
        if (prepared.storagePath && !oldPaths.has(prepared.storagePath)) uploadedPaths.push(prepared.storagePath);
        if (isProjectCategory) {
          for (const output of projectOutputStates) {
            const thumbnailFile = output.getSelectedThumb();
            if (thumbnailFile) {
              const isImage = thumbnailFile.type.startsWith('image/') || /\.(avif|gif|jpe?g|png|svg|webp)$/i.test(thumbnailFile.name);
              if (!isImage) throw new Error(`${output.title} 썸네일은 이미지 파일을 선택해 주세요.`);
              const thumbnailAsset = await uploadAsset(thumbnailFile, prepared.id, `${output.key}-thumbnail`);
              uploadedPaths.push(thumbnailAsset.storagePath);
              prepared[output.thumbKey] = thumbnailAsset.source;
              prepared[output.thumbPathKey] = thumbnailAsset.storagePath;
            }
            if (output.urlInput) prepared[output.urlKey] = output.urlInput.value.trim();
            const pdfFile = output.getSelectedPdf?.();
            if (pdfFile) {
              if (!/\.pdf$/i.test(pdfFile.name) && pdfFile.type !== 'application/pdf') throw new Error('기획서 파일은 PDF 형식만 업로드할 수 있습니다.');
              const normalizedPdf = pdfFile.type === 'application/pdf' ? pdfFile : new File([pdfFile], pdfFile.name, { type: 'application/pdf' });
              const pdfAsset = await uploadAsset(normalizedPdf, prepared.id, 'project-pdf');
              uploadedPaths.push(pdfAsset.storagePath);
              prepared.pdfUrl = pdfAsset.source;
              prepared.pdfStoragePath = pdfAsset.storagePath;
            }
          }
        }
        prepared = normalizeProject(prepared, projects.length);
        const nextProjects = [...projects];
        const oldIndex = currentExisting ? nextProjects.findIndex((project) => project.id === currentExisting.id) : -1;
        if (oldIndex >= 0) nextProjects[oldIndex] = prepared; else nextProjects.push(prepared);
        await writeProjects([prepared]);
        const keptPaths = new Set(projectStoragePaths(prepared));
        for (const oldPath of oldPaths) if (!keptPaths.has(oldPath)) await removeCloudAsset(oldPath);
        if (currentExisting?.mediaKey) await removeBlob(currentExisting.mediaKey).catch(() => {});
        persist(nextProjects);
        rebuildCards();
        setStatus('저장했습니다. 공개 페이지에 클라우드 변경사항이 반영됩니다.');
        const updated = projects.find((project) => project.id === next.id);
        if (updated) openDetails(updated, addButton);
      } catch (saveError) {
        for (const path of uploadedPaths) await removeCloudAsset(path);
        error.textContent = `저장할 수 없습니다: ${saveError.message || 'Supabase 설정과 관리자 권한을 확인해 주세요.'}`;
      } finally { save.disabled = false; }
    });
    showModal(existing ? modalReturnFocus : addButton);
  };

  const deleteProject = async (project) => {
    if (!isAdminUser || !supabaseClient) { setStatus('Supabase 관리자 로그인이 필요합니다.'); return; }
    if (!window.confirm(`“${project.title}” 작업물을 삭제할까요?`)) return;
    try {
      await ensureCloudSeeded();
      const current = projects.find((item) => item.id === project.id) || project;
      const { error } = await supabaseClient.from('projects').delete().eq('id', current.id);
      if (error) throw error;
      for (const path of projectStoragePaths(current)) await removeCloudAsset(path);
      const nextProjects = projects.filter((item) => item.id !== current.id);
      persist(nextProjects);
      if (current.mediaKey) await removeBlob(current.mediaKey).catch(() => {});
      if (current.mediaKey && mediaUrls.has(current.mediaKey)) { URL.revokeObjectURL(mediaUrls.get(current.mediaKey)); mediaUrls.delete(current.mediaKey); }
      rebuildCards();
      closeModal();
      setStatus('클라우드에서 작업물을 삭제했습니다.');
    } catch (error) { setStatus(`삭제하지 못했습니다: ${error.message}`); }
  };

  const renderAuthForm = () => {
    modalContent.replaceChildren();
    const form = document.createElement('form');
    form.className = 'archive-editor-form archive-auth-form';
    const heading = document.createElement('div'); heading.className = 'archive-editor-heading';
    const eyebrow = document.createElement('p'); eyebrow.className = 'archive-detail-kicker'; eyebrow.textContent = 'SUPABASE ADMIN';
    const title = document.createElement('h2'); title.id = 'archiveModalTitle'; title.textContent = '관리자 로그인';
    heading.append(eyebrow, title);
    const grid = document.createElement('div'); grid.className = 'archive-editor-grid';
    const email = document.createElement('input'); email.type = 'email'; email.autocomplete = 'username'; email.required = true; email.placeholder = '이메일';
    const password = document.createElement('input'); password.type = 'password'; password.autocomplete = 'current-password'; password.required = true; password.placeholder = '비밀번호';
    grid.append(field('EMAIL', 'email', email), field('PASSWORD', 'password', password));
    const error = document.createElement('p'); error.className = 'archive-editor-error'; error.setAttribute('role', 'alert');
    const actions = document.createElement('div'); actions.className = 'archive-editor-actions';
    const cancel = document.createElement('button'); cancel.type = 'button'; cancel.textContent = '취소'; cancel.addEventListener('click', closeModal);
    const submit = document.createElement('button'); submit.type = 'submit'; submit.textContent = '로그인';
    actions.append(cancel, submit); form.append(heading, grid, error, actions); modalContent.append(form);
    form.addEventListener('submit', async (event) => {
      event.preventDefault(); error.textContent = ''; submit.disabled = true;
      try {
        if (!supabaseClient) throw new Error('Supabase CDN을 불러오지 못했습니다.');
        const { data, error: authError } = await supabaseClient.auth.signInWithPassword({ email: email.value.trim(), password: password.value });
        if (authError) throw authError;
        await checkAdminAccess(data.user);
        if (!isAdminUser) throw new Error('이 계정은 아카이브 관리자 목록에 없습니다.');
        closeModal(); setStatus('관리자로 로그인했습니다.'); updateAdminAccess();
      } catch (authError) { error.textContent = authError.message || '로그인할 수 없습니다.'; }
      finally { submit.disabled = false; }
    });
    showModal(authButton);
  };

  const migrateLegacyProjects = async () => {
    if (!isAdminUser || !legacyProjects.length) return;
    if (!window.confirm(`이 브라우저에 저장된 작업물 ${legacyProjects.length}개를 Supabase로 옮길까요?`)) return;
    if (migrateButton) migrateButton.disabled = true;
    setStatus('기존 작업물과 미디어를 클라우드로 옮기는 중입니다…');
    const uploadedPaths = [];
    try {
      const migrated = [];
      for (const project of legacyProjects) {
        const prepared = await prepareForCloud(project);
        if (prepared.storagePath && prepared.storagePath !== project.storagePath) uploadedPaths.push(prepared.storagePath);
        migrated.push(prepared);
      }
      const migratedIds = new Set(migrated.map((item) => item.id));
      const merged = [...projects.filter((item) => !migratedIds.has(item.id)), ...migrated];
      await writeProjects(merged);
      cloudHasRows = Boolean(merged.length);
      legacyProjects = [];
      persist(merged);
      rebuildCards(); updateAdminAccess();
      setStatus(`작업물 ${migrated.length}개를 클라우드로 옮겼습니다.`);
    } catch (error) {
      await Promise.all(uploadedPaths.map(removeCloudAsset));
      setStatus(`이전하지 못했습니다: ${error.message || 'Supabase 설정을 확인해 주세요.'}`);
    } finally { if (migrateButton) migrateButton.disabled = false; }
  };

  const close = () => closeModal();
  modal.addEventListener('click', (event) => {
    if (event.target === modal.querySelector('[data-modal-dismiss]') || event.target.closest('[data-modal-close]')) close();
  });
  modal.addEventListener('wheel', (event) => event.stopPropagation(), { passive: true });
  document.addEventListener('keydown', (event) => {
    if (!lightbox.hidden) {
      if (event.key === 'Escape') { event.preventDefault(); closeLightbox(); return; }
      if (event.key === 'Tab') { event.preventDefault(); lightboxCloseButton.focus(); }
      return;
    }
    if (modal.hidden) return;
    if (event.key === 'Escape') { event.preventDefault(); closeModal(); }
    if (event.key === 'Tab') {
      const focusables = [...dialog.querySelectorAll('button:not(:disabled),a[href],input:not(:disabled),select:not(:disabled),textarea:not(:disabled)')];
      if (!focusables.length) return;
      const first = focusables[0]; const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });

  filterButtons.forEach((button) => button.addEventListener('click', () => setFilter(button.dataset.archiveFilter || 'all')));
  prevButton?.addEventListener('click', () => moveTo(activeIndex - 1));
  nextButton?.addEventListener('click', () => moveTo(activeIndex + 1));
  pagePrevButton?.addEventListener('click', () => {
    const pageIndex = Math.floor(activeIndex / INDEX_PAGE_SIZE);
    if (pageIndex > 0) moveTo((pageIndex - 1) * INDEX_PAGE_SIZE);
  });
  pageNextButton?.addEventListener('click', () => {
    const pageIndex = Math.floor(activeIndex / INDEX_PAGE_SIZE);
    const nextPageStart = (pageIndex + 1) * INDEX_PAGE_SIZE;
    if (nextPageStart < visibleCards.length) moveTo(nextPageStart);
  });
  addButton?.addEventListener('click', () => adminMode && isAdminUser && renderEditor());
  authButton?.addEventListener('click', async () => {
    if (!currentUser) { renderAuthForm(); return; }
    const { error } = await supabaseClient.auth.signOut();
    if (error) setStatus(`로그아웃하지 못했습니다: ${error.message}`);
    else { await checkAdminAccess(null); setStatus('로그아웃했습니다.'); }
  });
  migrateButton?.addEventListener('click', migrateLegacyProjects);

  let remoteDataReady = false;
  let pendingProjectsRefresh = false;
  let pendingParisRefresh = false;
  if (supabaseClient) {
    supabaseClient.auth.onAuthStateChange((_event, session) => {
      const user = session?.user || null;
      currentUser = user;
      isAdminUser = false;
      updateAdminAccess();
      window.setTimeout(() => checkAdminAccess(user).catch((error) => setStatus(`관리자 권한을 확인하지 못했습니다: ${error.message}`)), 0);
    });
    supabaseClient.auth.getSession().then(({ data, error }) => {
      if (error) throw error;
      return checkAdminAccess(data.session?.user || null);
    }).catch((error) => console.warn('[Archive] Could not restore Supabase session.', error));
    supabaseClient.channel('public-project-archive')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'projects' }, () => {
        if (!remoteDataReady) { pendingProjectsRefresh = true; return; }
        loadCloudProjects({ silent: true });
      })
      .subscribe();
  }

  const updatePageWheelLock = (duration = 450) => {
    window.swissCarouselWheelLockUntil = Math.max(
      Number(window.swissCarouselWheelLockUntil) || 0,
      performance.now() + duration
    );
  };
  const transitionTime = (value) => {
    const amount = Number.parseFloat(value) || 0;
    return value.trim().endsWith('ms') ? amount : amount * 1000;
  };
  const carouselMotionDuration = (element) => {
    if (!element) return 0;
    const style = getComputedStyle(element);
    const durations = style.transitionDuration.split(',').map(transitionTime);
    const delays = style.transitionDelay.split(',').map(transitionTime);
    return Math.max(0, ...durations.map((duration, index) => duration + delays[index % delays.length]));
  };
  const isInsideCardTrackHeight = (clientY) => {
    const stageRect = stage.getBoundingClientRect();
    const cardRects = visibleCards
      .filter((item) => !item.element.hidden)
      .map((item) => item.element.getBoundingClientRect())
      .filter((rect) => rect.width > 1 && rect.height > 1);
    if (!cardRects.length) return false;
    const cardTop = Math.min(...cardRects.map((rect) => rect.top));
    const cardBottom = Math.max(...cardRects.map((rect) => rect.bottom));
    const top = Math.max(stageRect.top, cardTop);
    const bottom = Math.min(stageRect.bottom, cardBottom);
    return clientY >= top && clientY <= bottom;
  };
  stage.addEventListener('wheel', (event) => {
    if (section.hidden || !section.classList.contains('is-active') || !isInsideCardTrackHeight(event.clientY)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    updatePageWheelLock(450);
    const now = performance.now();
    const elapsed = lastWheelAt ? Math.max(8, now - lastWheelAt) : 16;
    const delta = event.deltaY * (event.deltaMode === 1 ? 24 : event.deltaMode === 2 ? innerHeight : 1);
    wheelVelocity = wheelVelocity * 0.7 + (delta / elapsed) * 0.3;
    lastWheelAt = now;
    wheelDelta += delta;
    if (wheelIdleTimer) clearTimeout(wheelIdleTimer);
    wheelIdleTimer = window.setTimeout(() => {
      const impulse = wheelDelta + wheelVelocity * 36;
      wheelDelta = 0;
      wheelVelocity = 0;
      lastWheelAt = 0;
      wheelIdleTimer = 0;
      if (Math.abs(impulse) < 24) return;
      const direction = Math.sign(impulse);
      const steps = Math.max(1, Math.min(2, Math.round(Math.abs(impulse) / 220)));
      moveTo(activeIndex + direction * steps);
      updatePageWheelLock(carouselMotionDuration(visibleCards[activeIndex]?.element) + 450);
    }, 125);
  }, { capture: true, passive: false });
  stage.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      moveTo(activeIndex + (event.key === 'ArrowRight' ? 1 : -1));
    }
  });
  stage.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 || !event.isPrimary) return;
    pointerStart = { x: event.clientX, y: event.clientY, id: event.pointerId };
    dragMoved = false;
    stage.classList.add('is-dragging');
  });
  stage.addEventListener('pointermove', (event) => {
    if (!pointerStart || event.pointerId !== pointerStart.id) return;
    const dx = event.clientX - pointerStart.x;
    const dy = event.clientY - pointerStart.y;
    if (!dragMoved && Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy) * 1.15) {
      dragMoved = true;
      try { stage.setPointerCapture(event.pointerId); } catch { /* Pointer capture may be unavailable in embedded previews. */ }
    }
  });
  const endDrag = (event) => {
    if (!pointerStart || event.pointerId !== pointerStart.id) return;
    const dx = event.clientX - pointerStart.x;
    if (dragMoved && Math.abs(dx) > 35) {
      moveTo(activeIndex + (dx < 0 ? 1 : -1));
      suppressNextClick = true;
      setTimeout(() => { suppressNextClick = false; }, 0);
    }
    pointerStart = null;
    dragMoved = false;
    stage.classList.remove('is-dragging');
  };
  stage.addEventListener('pointerup', endDrag);
  stage.addEventListener('pointercancel', endDrag);

  const refreshWhenActive = () => {
    if (!section.hidden && section.classList.contains('is-active')) {
      activeIndex = 0;
      renderIndexButtons();
      updateCarousel();
      requestAnimationFrame(updateCarousel);
    } else stopPreviews();
  };
  const sceneObserver = new MutationObserver(refreshWhenActive);
  sceneObserver.observe(section, { attributes: true, attributeFilter: ['hidden', 'class'] });
  const resizeObserver = 'ResizeObserver' in window ? new ResizeObserver(updateCarousel) : null;
  if (resizeObserver) resizeObserver.observe(stage);
  else window.addEventListener('resize', updateCarousel, { passive: true });

  window.PortfolioArchiveAdmin = Object.freeze({
    isAdmin: () => isAdminUser,
    loadParisTracks,
    saveParisTracks,
    uploadParisPreview
  });
  window.PortfolioArchiveData = Object.freeze({
    getProjects: () => projects.map((project) => ({ ...project, tools: [...(project.tools || [])] })),
    resolveMedia: async (projectId) => {
      const project = projects.find((item) => String(item.id) === String(projectId));
      return project ? sourceFor(project) : '';
    }
  });
  if (supabaseClient) {
    supabaseClient.channel('portfolio-paris-tracks-live')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'paris_tracks' }, () => {
        if (!remoteDataReady) { pendingParisRefresh = true; return; }
        loadParisTracks().then(publishParisTracks).catch((error) => console.warn('[Archive] Could not refresh live Paris tracks.', error));
      })
      .subscribe();
  }
  updateAdminAccess();
  if (!adminMode && adminTools) adminTools.remove();

  const initializeRemoteContent = async () => {
    const [projectsResult, parisResult] = await Promise.allSettled([
      loadCloudProjects({ initial: true, silent: true }),
      loadParisTracks()
    ]);
    if (projectsResult.status === 'rejected') console.warn('[Archive] Initial project data request failed.', projectsResult.reason);
    if (parisResult.status === 'rejected') console.warn('[Archive] Initial Paris track request failed.', parisResult.reason);
    rebuildCards();
    if (parisResult.status === 'fulfilled' && parisResult.value?.length) publishParisTracks(parisResult.value);
    document.documentElement.classList.remove('portfolio-data-loading');
    remoteDataReady = true;
    window.dispatchEvent(new Event('portfolio:archive-ready'));
    if (pendingProjectsRefresh) { pendingProjectsRefresh = false; loadCloudProjects({ silent: true }); }
    if (pendingParisRefresh) { pendingParisRefresh = false; loadParisTracks().then(publishParisTracks).catch((error) => console.warn('[Archive] Could not refresh live Paris tracks.', error)); }
  };
  initializeRemoteContent().catch((error) => {
    console.warn('[Archive] Could not initialize cloud content.', error);
    rebuildCards();
    document.documentElement.classList.remove('portfolio-data-loading');
    remoteDataReady = true;
    window.dispatchEvent(new Event('portfolio:archive-ready'));
  });
})();
