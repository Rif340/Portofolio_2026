(() => {
  const viewer = document.getElementById('portfolioPdf');
  if (!viewer || typeof viewer.showModal !== 'function') return;

  const get = (id) => document.getElementById(id);
  const scroll = get('pdfScroll');
  const pages = get('pdfPages');
  const status = get('pdfStatus');
  const pageNumber = get('pdfPageNumber');
  const previous = get('pdfPrevious');
  const next = get('pdfNext');
  const zoom = get('pdfScale');
  const zoomOut = get('pdfZoomOut');
  const zoomIn = get('pdfZoomIn');
  const thumbnails = get('pdfThumbnails');
  const sidebarButton = get('pdfSidebar');
  const find = get('pdfFind');
  const search = get('pdfSearch');
  const query = find.querySelector('input');
  const searchStatus = find.querySelector('[role="status"]');
  const download = get('pdfDownload');
  const title = get('portfolioPdfTitle');
  const print = get('pdfPrint');
  const fullscreen = get('pdfFullscreen');
  const zoomSteps = [0.5, 0.75, 1, 1.25, 1.5, 2, 3];
  const documentControls = [pageNumber, previous, next, zoom, zoomOut, zoomIn, sidebarButton, search, print];
  const sheets = [];
  let currentPage = 1;
  let engine;
  let activeDocument;
  let rendering;
  let renderVersion = 0;
  let renderTask;
  let searchVersion = 0;
  let navigationTop = null;

  const loadScript = (path) => new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = path;
    script.onload = () => resolve(script);
    script.onerror = () => {
      script.remove();
      reject(new Error('Gagal memuat ' + path));
    };
    document.head.appendChild(script);
  });

  const updatePage = (number) => {
    currentPage = number;
    pageNumber.value = number;
    previous.disabled = number <= 1;
    next.disabled = number >= sheets.length;
    sheets.forEach(({ thumbnail }, index) => {
      if (index + 1 === number) thumbnail.setAttribute('aria-current', 'page');
      else thumbnail.removeAttribute('aria-current');
    });
  };

  const goToPage = (number) => {
    if (!sheets.length) return;
    const target = Math.max(1, Math.min(sheets.length, Math.trunc(number) || currentPage));
    const page = sheets[target - 1].element;
    scroll.scrollTop = page.getBoundingClientRect().top - scroll.getBoundingClientRect().top + scroll.scrollTop - 12;
    navigationTop = scroll.scrollTop;
    updatePage(target);
  };

  const getScale = () => {
    const setting = zoom.value;
    if (zoomSteps.includes(Number(setting))) return Number(setting);
    const { width, height } = sheets[currentPage - 1].size;
    const fitWidth = Math.max(1, scroll.clientWidth - 26) / width;
    if (setting === 'width') return fitWidth;
    if (setting === 'fit') return Math.min(fitWidth, Math.max(1, scroll.clientHeight - 26) / height);
    return Math.min(fitWidth, 1.25, 992 / width);
  };

  const drawThumbnail = (sheet) => {
    if (sheet.preview.width > 0 || !sheet.canvas) return;
    sheet.preview.width = 96;
    sheet.preview.height = Math.round(96 * sheet.canvas.height / sheet.canvas.width);
    const context = sheet.preview.getContext('2d');
    context.drawImage(sheet.canvas, 0, 0, sheet.preview.width, sheet.preview.height);
  };

  const renderPages = async () => {
    if (!viewer.open || !sheets.length) return;
    const version = ++renderVersion;
    const targetPage = currentPage;
    const scale = getScale();
    const viewports = sheets.map(({ page, element }) => {
      const viewport = page.getViewport({ scale: scale * 96 / 72 });
      element.style.width = viewport.width + 'px';
      element.style.height = viewport.height + 'px';
      return viewport;
    });
    goToPage(targetPage);

    renderTask?.cancel();
    try {
      for (let index = 0; index < sheets.length; index++) {
        if (version !== renderVersion) return;
        const sheet = sheets[index];
        const viewport = viewports[index];
        const dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(16000000 / (viewport.width * viewport.height)));
        const canvas = document.createElement('canvas');
        canvas.width = Math.ceil(viewport.width * dpr);
        canvas.height = Math.ceil(viewport.height * dpr);
        canvas.setAttribute('aria-hidden', 'true');
        renderTask = sheet.page.render({
          canvas,
          viewport,
          transform: dpr === 1 ? null : [dpr, 0, 0, dpr, 0, 0],
        });
        await renderTask.promise;
        if (version !== renderVersion) return;
        sheet.canvas = canvas;
        sheet.element.replaceChildren(canvas);
        if (!thumbnails.hidden) drawThumbnail(sheet);
      }
      status.hidden = true;
    } catch (error) {
      if (error.name !== 'RenderingCancelledException') {
        status.hidden = false;
        status.textContent = 'Halaman PDF gagal ditampilkan. Gunakan tombol Download untuk membuka berkas.';
      }
    }
  };

  const refresh = () => {
    rendering = renderPages();
  };

  const loadEngine = () => {
    if (!engine) {
      engine = Promise.all([
        window.pdfjsLib || loadScript('vendor/pdfjs/pdf.js'),
        window.pdfjsWorker || loadScript('vendor/pdfjs/pdf.worker.js'),
      ]).catch((error) => {
        engine = undefined;
        throw error;
      });
    }
    return engine;
  };

  const releaseDocument = () => {
    const documentState = activeDocument;
    activeDocument = undefined;
    renderVersion++;
    searchVersion++;
    renderTask?.cancel();
    renderTask = undefined;
    if (documentState?.url) URL.revokeObjectURL(documentState.url);
    documentState?.task?.destroy().catch(() => {});
    sheets.length = 0;
    pages.replaceChildren();
    thumbnails.replaceChildren();
  };

  const isActive = (documentState) => viewer.open && activeDocument === documentState;

  const loadDocument = async (card, documentState) => {
    await loadEngine();
    if (!isActive(documentState)) return;
    const script = await loadScript(card.dataset.pdfSrc);
    script.remove();
    if (!isActive(documentState)) return;
    const data = Uint8Array.from(atob(script.pdfData), (character) => character.charCodeAt(0));
    documentState.url = URL.createObjectURL(new Blob([data], { type: 'application/pdf' }));
    download.href = documentState.url;
    download.download = card.dataset.pdfTitle + '.pdf';

    documentState.task = window.pdfjsLib.getDocument({ data });
    const documentPdf = await documentState.task.promise;
    const pageModels = await Promise.all(
      Array.from({ length: documentPdf.numPages }, (_, index) => documentPdf.getPage(index + 1))
    );
    if (!isActive(documentState)) return;
    for (const page of pageModels) {
      const number = page.pageNumber;
      const element = document.createElement('figure');
      element.className = 'pdf-page';
      element.setAttribute('aria-label', 'Halaman ' + number);
      pages.append(element);

      const thumbnail = document.createElement('button');
      thumbnail.type = 'button';
      thumbnail.className = 'pdf-thumb';
      thumbnail.setAttribute('aria-label', 'Ke halaman ' + number);
      const preview = document.createElement('canvas');
      preview.width = 0;
      preview.height = 0;
      preview.setAttribute('aria-hidden', 'true');
      const label = document.createElement('span');
      label.textContent = number;
      thumbnail.append(preview, label);
      thumbnail.addEventListener('click', () => goToPage(number));
      thumbnails.append(thumbnail);

      sheets.push({ page, element, thumbnail, preview, size: page.getViewport({ scale: 96 / 72 }) });
    }
    get('pdfPageCount').textContent = documentPdf.numPages;
    pageNumber.max = documentPdf.numPages;
    documentControls.forEach((control) => {
      control.disabled = false;
    });
    status.hidden = true;
    updatePage(1);
  };

  document.querySelectorAll('[data-pdf-src][aria-controls="portfolioPdf"]').forEach((card) => {
    card.addEventListener('click', async (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (viewer.open) return;
      releaseDocument();
      const documentState = {};
      activeDocument = documentState;
      title.textContent = card.dataset.pdfTitle;
      download.href = card.href;
      download.removeAttribute('download');
      documentControls.forEach((control) => { control.disabled = true; });
      currentPage = 1;
      pageNumber.value = '1';
      get('pdfPageCount').textContent = '–';
      zoom.value = 'auto';
      navigationTop = null;
      thumbnails.hidden = true;
      sidebarButton.setAttribute('aria-expanded', 'false');
      find.hidden = true;
      search.setAttribute('aria-expanded', 'false');
      find.reset();
      searchStatus.textContent = '';
      status.hidden = false;
      status.textContent = 'Memuat PDF…';
      viewer.showModal();
      try {
        await loadDocument(card, documentState);
        if (isActive(documentState)) refresh();
      } catch (error) {
        if (!isActive(documentState)) return;
        status.hidden = false;
        status.textContent = 'PDF gagal dimuat. Coba buka kembali atau gunakan tombol Download.';
        console.error(error);
      }
    });
  });

  previous.addEventListener('click', () => goToPage(currentPage - 1));
  next.addEventListener('click', () => goToPage(currentPage + 1));
  pageNumber.addEventListener('change', () => goToPage(Number(pageNumber.value)));
  pageNumber.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') goToPage(Number(pageNumber.value));
  });
  scroll.addEventListener('scroll', () => {
    if (navigationTop === scroll.scrollTop) return;
    navigationTop = null;
    const top = scroll.getBoundingClientRect().top + 20;
    const index = sheets.findIndex(({ element }) => element.getBoundingClientRect().bottom > top);
    if (index >= 0 && currentPage !== index + 1) updatePage(index + 1);
  }, { passive: true });

  zoom.addEventListener('change', refresh);
  const stepZoom = (direction) => {
    const scale = getScale();
    const step = direction > 0
      ? zoomSteps.find((value) => value > scale + 0.001)
      : zoomSteps.findLast((value) => value < scale - 0.001);
    if (step === undefined) return;
    zoom.value = step;
    refresh();
  };
  zoomOut.addEventListener('click', () => stepZoom(-1));
  zoomIn.addEventListener('click', () => stepZoom(1));
  window.addEventListener('resize', refresh);

  sidebarButton.addEventListener('click', () => {
    thumbnails.hidden = !thumbnails.hidden;
    sidebarButton.setAttribute('aria-expanded', String(!thumbnails.hidden));
    if (!thumbnails.hidden) sheets.forEach(drawThumbnail);
    refresh();
  });
  search.addEventListener('click', () => {
    find.hidden = !find.hidden;
    search.setAttribute('aria-expanded', String(!find.hidden));
    if (!find.hidden) query.focus();
  });
  find.addEventListener('submit', async (event) => {
    event.preventDefault();
    const term = query.value.trim().toLocaleLowerCase();
    const version = ++searchVersion;
    searchStatus.textContent = '';
    if (!term) return;
    try {
      const contents = await Promise.all(sheets.map(({ page }) => page.getTextContent()));
      if (version !== searchVersion) return;
      const texts = contents.map(({ items }) => items.map((item) => item.str || '').join(' ').trim().toLocaleLowerCase());
      if (!texts.some(Boolean)) {
        searchStatus.textContent = 'PDF hasil pindai ini tidak memiliki teks yang bisa dicari.';
        return;
      }
      const matches = texts.flatMap((text, index) => text.includes(term) ? [index + 1] : []);
      if (matches.length) goToPage(matches.find((number) => number > currentPage) || matches[0]);
      searchStatus.textContent = matches.length ? matches.length + ' halaman cocok.' : 'Teks tidak ditemukan.';
    } catch {
      if (version === searchVersion) searchStatus.textContent = 'Teks PDF gagal dibaca.';
    }
  });
  fullscreen.hidden = !document.fullscreenEnabled;
  fullscreen.addEventListener('click', () => {
    const action = document.fullscreenElement ? document.exitFullscreen() : viewer.requestFullscreen();
    action.catch(() => {});
  });
  print.addEventListener('click', async () => {
    await rendering;
    window.print();
  });
  viewer.addEventListener('close', () => {
    if (viewer.open) return;
    releaseDocument();
    if (document.fullscreenElement === viewer) document.exitFullscreen().catch(() => {});
  });
})();
