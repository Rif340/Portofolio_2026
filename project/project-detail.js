/* ===================================================
   PROJECT-DETAIL.JS — navigasi, data proyek, dan carousel
   URL bersih tanpa query string (?id= / &y=)
=================================================== */

(() => {
  /* baca posisi gulir tersimpan dari window.name atau sessionStorage */
  let savedY = NaN;
  try {
    if (window.name && window.name.indexOf('__returnState:') === 0) {
      const st = JSON.parse(window.name.slice('__returnState:'.length));
      if (Number.isFinite(st && st.y)) savedY = st.y;
    }
  } catch {}
  try {
    if (!Number.isFinite(savedY)) {
      const sy = parseInt(sessionStorage.getItem('returnScrollY') || '', 10);
      if (Number.isFinite(sy)) savedY = sy;
    }
  } catch {}

  const homeUrl = location.protocol === 'file:' ? '../index.html' : '../';
  const goBack = (e) => {
    if (e && (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)) return;
    if (e) e.preventDefault();
    const state = { skipIntro: true, y: Number.isFinite(savedY) ? savedY : null };
    try { window.name = '__returnState:' + JSON.stringify(state); } catch {}
    try {
      sessionStorage.setItem('skipIntro', '1');
      if (Number.isFinite(savedY)) sessionStorage.setItem('returnScrollY', String(savedY));
    } catch {}
    window.location.href = homeUrl;
  };

  const backBtn = document.getElementById('projBackBtn');
  const crumbHome = document.getElementById('projBreadcrumbHome');
  if (backBtn) backBtn.addEventListener('click', goBack);
  if (crumbHome) {
    crumbHome.href = homeUrl;
    crumbHome.addEventListener('click', goBack);
  }

  /* data semua proyek */
  const PROJECTS = {
    'tahfizd-tracker': {
      title:     'Tahfizd Tracker',
      shortDesc: 'Aplikasi web presensi kehadiran dan pemantauan setoran hafalan Al-Qur’an untuk Sekolah Islam Terpadu At-Taubah Karawang. Menggantikan pencatatan absensi kertas manual dengan sistem terkomputerisasi berbasis pemindaian QR Code dan validasi radius lokasi (GPS Geofencing).',
      longDesc:  'Dikembangkan menggunakan PHP, framework Laravel, dan database MySQL dengan pendekatan SDLC Prototyping. Membantu guru tahfizd mencatat progres hafalan ayat dan surat per murid, mengelola rekapitulasi kehadiran (Sakit, Izin, Alpa), serta memantau perkembangan hafalan secara tertata.',
      tech:      ['Laravel', 'PHP', 'MySQL', 'Docker', 'HTML', 'CSS', 'JavaScript', 'Figma', 'draw.io'],
      images:    [
        { src: '../assets/e11cbe823fccd8c2569d8e33a831a81eb70c4351768bcd91718870f89b995f4e.png',               alt: 'Tahfizd Tracker — Platform Tahfizd & Kehadiran Sekolah' },
        { src: '../assets/28055fdaadf6aa90eb0e854343511705b93e87496e2f3a0f87e8768273b3f252.png', alt: 'Rancang Bangun Aplikasi Presensi & Pemantauan Hafalan Al-Qur\'an' },
        { src: '../assets/510532c97dbdb25c900c9340ad6e8b82251c1d5ec2fd66b566ff86f36d4a5ba2.jpg',  alt: 'Observasi & Wawancara — Bpk. Sofyan Sorry, SDIT At-Taubah' },
        { src: '../assets/dff1ff74a2c9591810e1283c0c048fe8a820a7ded0ea2eba91e8a0ab321c96dd.jpg',      alt: 'UseCase Diagram — Guru, Murid, dan Admin' },
        { src: '../assets/aa64772c30d5587cc7022934ca59ddabe8614418de04078537e404036352a04a.jpg',     alt: 'Activity Diagram — Proses Absensi QR Code' },
        { src: '../assets/c7f6950ac32fd0286ca585d661efecc476c1c23a632f96050b50e325e248b7f8.jpg',     alt: 'Sequence Diagram — Alur Absensi Kehadiran' },
        { src: '../assets/2d79244e527b14714e20523bd65999fd97266b73803a81b9d292b2e5339cd790.png',        alt: 'Class Diagram — Struktur Sistem Tahfizd Tracker' },
        { src: '../assets/3c405d8580c93965c217eb23690f51362519a95cb99bb7e21716dc3309c21bb3.jpg',                  alt: 'Entity Relational Database — Skema Relasi Data' },
        { src: '../assets/322ebb561aa0ed0f8b19135009ac0585546f73e961241adf6b9b91225e315657.png',    alt: 'UI: Absensi Kehadiran — Masuk & Pulang' },
        { src: '../assets/9b4e85b1311f21bbeb907cd49cd21eab1d3a9d8c5db10079fedac3d8644fe221.png',              alt: 'UI: Form Absensi — Pemindaian QR Code' },
        { src: '../assets/db31b85d76701b4a90be85e89e56b9df90504c51c367e8f42827c046f2d3ad72.png',        alt: 'UI: Progres Murid — Daftar Surat & Progress Hafalan' },
        { src: '../assets/a1246d5bd25cc827fedbffcf11abe6d7075b0b9e71d2dbec4a3b29a703f2ad30.png',       alt: 'UI: Detail Absensi — Statistik Kehadiran' },
        { src: '../assets/17b0e602d111b9f4f6519129761c0aeb1e0e36cc970f8b7d7bfa2ad67146c4ad.png',          alt: 'Laporan Rekapitulasi Kehadiran Guru — Cetak PDF' },
        { src: '../assets/5577b9b9ce43f1d68e188649ee94de76a3512f2f68295dca383af589c0a4e458.png',              alt: 'UI: Profile & QR Code Pengguna' }
      ],
      visitUrl:  'https://tahfizd-tracker.onrender.com/',
      figmaUrl:  'https://www.figma.com/design/Hyl4yEbzTYDAygeNEAQL4K/UI-UX-SDIT-AT-TAUBAH?node-id=0-1&t=ORrK2nfMHFjyFuZy-1',
      drawioUrl: 'https://drive.google.com/file/d/1yoYiMq9-2Grj2NbExBZQEMwH6HyCzxN-/view?usp=drivesdk'
    },
    'arifs-workspace-folio': {
      title:     "Arif's Workspace Folio",
      shortDesc: 'Portofolio interaktif yang dirancang dengan pendekatan editorial dan animasi scroll yang halus. Setiap bagian saling terhubung dari hero, section about dengan topografi WebGL, galeri foto, hingga form kontak.',
      longDesc:  'Dibangun tanpa framework menggunakan HTML, CSS, dan JavaScript vanilla. Dilengkapi animasi scroll custom, efek topografi WebGL/GLSL, galeri interaktif, serta validasi form berlapis.',
      tech:      ['HTML', 'CSS', 'JavaScript', 'WebGL', 'GLSL', 'Docker', 'Figma'],
      images:    [
        { src: '../assets/c045e0d4729732deb46c877df98d6b9a3d1f99a327ac6a4403cb6c9b038a2d35.png', alt: 'Halaman hero portofolio — tampilan utama' },
        { src: '../assets/11644fd48da9dd2cc195969cb898aafc3ea58728f52d4221e0ff2eb30248420b.jpg',   alt: 'Galeri foto — kegiatan mengajar di SMK' },
        { src: '../assets/fcc055641d4b479bec20066ecd90d20c0cb18a064cf69cc0a4cd9f94c61d8df5.jpg',   alt: 'Galeri foto — foto bersama siswa' },
        { src: '../assets/94a107e2d9ec01d242fa23a4db9f5fe4b17346eac05c0818b673ba558cfec42a.jpg',   alt: 'Galeri foto — depan Fakultas Ilmu Komputer' },
        { src: '../assets/fe3f68cec0c8eb95376be444eb405b8e6e8b65dfa0b017412e32197dca0acc6e.jpg',   alt: 'Galeri foto — tim di kampus' },
        { src: '../assets/1c62c5595ecfd06584b886fe295cb1b59f05e1cbb4e360257b7e945387370a0f.png',  alt: 'Foto profil Muhammad Arif Wicaksono' }
      ],
      visitUrl:  homeUrl,
      figmaUrl:  'https://www.figma.com/design/dummy-arifs-folio',
      drawioUrl: 'https://app.diagrams.net/#Gdummy-arifs-folio'
    },
    'data-insight-dashboard': {
      title:     'Data Insight Dashboard',
      shortDesc: 'Technical Assignment dari program pelatihan "Dari Data Menjadi Berdaya" (WJYIP × Percikan Iman) sebagai syarat menuju tahap sertifikasi. Berperan sebagai Data Analyst untuk membantu Sales Manager toko fashion online Gayanara menelusuri penyebab penurunan omzet dan mengungkap Revenue Loss sebesar Rp 229,16 juta (15,33%) dari 3.000 transaksi.',
      longDesc:  'Analisis disusun untuk menjawab 4 pertanyaan bisnis utama—tingkat Revenue Loss, kategori & merek penyumbang kerugian terbesar, wilayah berisiko tinggi (Manado & Banjarmasin), serta rekomendasi aksi strategis. Pengerjaan meliputi pembersihan 5 sheet dataset mentah di Google Sheets (menangani 14 variasi typo kategori dan 1.786 data promo kosong), perancangan Star Schema ERD, penyusunan laporan Business Insight, hingga dashboard interaktif di Google Looker Studio.',
      tech:      ['Google Looker Studio', 'Google Sheets'],
      images:    [
        { src: '../assets/2198633530fd2882dc7a7c448da4f37ed15caf0c8f632c71fa34cbad1de5c732.png',           alt: 'Gayanara — Analisis Tren Penjualan Showcase' },
        { src: '../assets/e98434b76ee394bde87d9c3f962ba072798d19efba55280e664d66b05f428df8.jpg',              alt: 'Gayanara — Cover Analisis Penjualan & Revenue Loss' },
        { src: '../assets/1c11e33a5e4ed3aa99449150f70d7953ef671bcee24eb04a019618412eb80e5e.jpg',   alt: 'Business Problem — Understanding the Revenue Loss' },
        { src: '../assets/8f9532ef3bcb3b209181937578fdd8a870f09a3a0962b61901952f61d76c0554.jpg',    alt: '01. Data Processing & Cleaning' },
        { src: '../assets/15f88ac9662815cba2f1b9af6e0b0b6f33f00e1b8e8fd0731c402b01fede033f.png',           alt: 'Data Preparation Workflow' },
        { src: '../assets/3782b51d466f5967e4cd8b0e4504d78763d1dbdebe9efa0b8cbec524ee22fc96.jpg',      alt: '02. Data Modeling & Architecture' },
        { src: '../assets/54949568925806c20fc7a62fbf8cbc79245ce3d706bfa6e22d0984a8792620da.png',                alt: 'Skema Relasi Data Modeling (ERD)' },
        { src: '../assets/48dbdd37ae97bb81c6684b774155a149ab7d9a6dc4df571c430cebfa747b6e80.jpg', alt: '03. Dashboard Overview & KPI' },
        { src: '../assets/a415f058561f024e158da6f3cf7a7a9e8c2fb12dd5eadd5fbecd3a418047d879.jpg',  alt: 'Sales Performance Dashboard' },
        { src: '../assets/4bf021d2170f02d8edc56db8fa857dc43fd267f856c054b9aa9d2f480cbe53d4.png',       alt: 'Revenue Loss Analysis' },
        { src: '../assets/27dba2cd5362975d54dd0c0a6cb36f2a0fad9904ea04be1e895f570535cc6f7a.png',       alt: 'Product Revenue Loss' },
        { src: '../assets/950ff796d52cc7e3738af1e2f23053bdbc833fc00eee22db5c9c24a7281c955e.png',  alt: 'Location Analysis' },
        { src: '../assets/79f3d30ee42eca2ce2d72e2a5275f2536a9d495791fa6dfd4bdabb8175589818.jpg',    alt: 'Strategic Recommendations' },
        { src: '../assets/664bd980207e85aca8b16dddd0639b52659c41114c1cfc895169880b079c18fb.jpg',            alt: 'Penutup — Terima Kasih' }
      ],
      actions:   [
        { label: 'Lihat Dashboard',   icon: 'chart', cls: 'visit',     url: 'https://datastudio.google.com/reporting/eb11e367-7c46-4f36-9e5a-3c87074a97b6' },
        { label: 'Lihat Spreadsheet', icon: 'sheet', cls: 'secondary', url: 'https://docs.google.com/spreadsheets/d/1AyiPi879luksdf79f_sTYPZYJmM1dQCBjDfhe_NYguw/edit?usp=sharing' }
      ]
    },
    'umkm-gandoang': {
      title:     'UMKM Gandoang',
      shortDesc: 'Sistem Manajemen UMKM Desa Gandoang membantu pelaku usaha mempromosikan produk lokal, mengelola profil usaha, dan mengajukan bantuan. Pengunjung dapat menelusuri katalog dan melihat detail produk.',
      longDesc:  'Administrator dan kepala desa dapat memantau pengajuan bantuan, sementara administrator juga dapat memverifikasi data UMKM. Rancangan antarmuka tersedia di Figma, dan alur serta struktur data sistem didokumentasikan melalui Use Case Diagram, ERD, dan Activity Diagram.',
      tech:      ['PHP', 'MySQL', 'Docker', 'Bootstrap', 'HTML', 'CSS', 'JavaScript', 'Figma', 'draw.io'],
      images:    [
        { src: '../assets/33e4a005b1d8b1fba15cb5abab9c0bd53195df4a2e45f9e52f0d4d6156785b3f.webp',  alt: 'Tampilan beranda UMKM Gandoang' },
        { src: '../assets/9bd71921659637236523f41c636e5edcd714da344356d2084a8f8b2da339f05a.webp',  alt: 'Katalog produk dan rekomendasi UMKM Gandoang' },
        { src: '../assets/11fffdff72b15026afdd002a9001125e59141e4077df0eea12bef5851c36ba73.webp', alt: 'Use Case Diagram peran pengguna UMKM Gandoang' },
        { src: '../assets/27f6c8356ab63c65a400bf08a09d16ace1d0e6c990d512febc22610e4303d66b.webp',      alt: 'ERD basis data sistem UMKM Gandoang' },
        { src: '../assets/69c425718597f6ff3dd78702b75931529d4b9be1ba90aeca33f95b2e99bf7f34.webp', alt: 'Activity Diagram pengelolaan produk, pengajuan bantuan, dan penelusuran katalog' },
        { src: '../assets/3609870a567bc1602599c102b51378d805acefd7b6594b5954148f32b99f38fb.webp', alt: 'Wawancara Kepala Desa Gandoang tentang wadah bagi pelaku UMKM' },
        { src: '../assets/630a82c2eb9cdca8ba4ca141a86289ce924c434d7cd048ef64def3a5312db88e.webp', alt: 'Lanjutan wawancara Kepala Desa Gandoang tentang bazar dan usulan sistem manajemen UMKM' },
        { src: '../assets/605c1ee52d98082fc7bdfd169adf9d3111639fb9078a9854693a961fd1acf9fc.webp', alt: 'Dokumentasi wawancara dengan pelaku UMKM budidaya lele' },
        { src: '../assets/8a05e770bd574500123f0e96332b62e12cf25249aa8bad02d00e75bcd1cf3e1e.webp', alt: 'Tanya jawab tentang alur budidaya lele dan pemasaran produk' }
      ],
      visitUrl:  'https://umkm-gandoang.infinityfreeapp.com/',
      figmaUrl:  'https://www.figma.com/design/parPlDv9eEu6zUXiqO4jCB/Salinan-UMKM-Desa-Gandoan?node-id=0-1&t=KSVWNMRTuQKX7y7T-1',
      drawioUrl: 'https://drive.google.com/file/d/1bfW_9skvbIBJIuR1YbxqctlgX4A3P_Bj/view?usp=sharing'
    }
  };

  const projId = document.body.dataset.projId || '';
  const data   = PROJECTS[projId];

  const elLayout  = document.getElementById('projLayout');
  const elNoFound = document.getElementById('projNotFound');
  const elCrumb   = document.getElementById('projBreadcrumbName');
  const elTitle   = document.getElementById('projTitle');
  const elShort   = document.getElementById('projShortDesc');
  const elLong    = document.getElementById('projLongDesc');
  const elToggle  = document.getElementById('projToggleBtn');
  const elPills   = document.getElementById('projTechPills');
  const elActions = document.getElementById('projActions');
  const elTrack   = document.getElementById('projCarouselTrack');
  const elDots    = document.getElementById('projCarouselDots');
  const elPrev    = document.getElementById('projPrevBtn');
  const elNext    = document.getElementById('projNextBtn');

  if (!data) {
    if (elLayout) elLayout.hidden = true;
    if (elNoFound) {
      elNoFound.hidden = false;
      const nfBtn = elNoFound.querySelector('button');
      if (nfBtn) nfBtn.addEventListener('click', goBack);
    }
    return;
  }

  document.title      = `${data.title} — Arif's Folio`;
  elCrumb.textContent = data.title;
  elTitle.textContent = data.title;
  elShort.textContent = data.shortDesc;

  if (data.longDesc) {
    elLong.textContent = data.longDesc;
    elToggle.hidden    = false;
    elToggle.addEventListener('click', () => {
      const open = elLong.classList.toggle('open');
      elToggle.classList.toggle('open', open);
      elToggle.setAttribute('aria-expanded', String(open));
      elToggle.childNodes[0].textContent = open ? 'Sembunyikan ' : 'Lihat selengkapnya ';
    });
  }

  /* peta ikon teknologi ke file SVG lokal di assets/icons/ */
  const TECH_ICONS = {
    html:           '../assets/34826e5b3315daadf4fa15f723a3c1d5ba4a89277bfd94e22ac4d7d3d54338c5.svg',
    html5:          '../assets/34826e5b3315daadf4fa15f723a3c1d5ba4a89277bfd94e22ac4d7d3d54338c5.svg',
    css:            '../assets/36b7d94b657d571d3f94042acbf6a4c86a5301a222f83f4b4583ad2acf6e297d.svg',
    css3:           '../assets/36b7d94b657d571d3f94042acbf6a4c86a5301a222f83f4b4583ad2acf6e297d.svg',
    javascript:     '../assets/0656ff65fc8eeacda5c78d7f9ffe91ec1eb919db64f56e0b7dcd460af4bbd36c.svg',
    js:             '../assets/0656ff65fc8eeacda5c78d7f9ffe91ec1eb919db64f56e0b7dcd460af4bbd36c.svg',
    typescript:     '../assets/c9191199f4049920c2fc19035b8a6664f37f4689fcd9e8434e786097e78863f0.svg',
    ts:             '../assets/c9191199f4049920c2fc19035b8a6664f37f4689fcd9e8434e786097e78863f0.svg',
    figma:          '../assets/d37c2bf1a1d4f10aeffb224e44da672cb8b9510f6e5a2e24b61758262995805e.svg',
    chartjs:        '../assets/460f459c42555845687842fd5f996d0d856a625190f02e9ca7dcb1ed78de930f.svg',
    'chart.js':     '../assets/460f459c42555845687842fd5f996d0d856a625190f02e9ca7dcb1ed78de930f.svg',
    webgl:          '../assets/8e7931500f2d75eb7615b6cb0660e20c4408a594973280b44b1bcaf404e05675.svg',
    glsl:           '../assets/a245f2e33a554704c490618de8a50a5282ae18fea5d84223e19a5758551474db.svg',
    opengl:         '../assets/a245f2e33a554704c490618de8a50a5282ae18fea5d84223e19a5758551474db.svg',
    react:          '../assets/5825b649c8c04dec13ecf01d0182401bd0ec71789d2fa06224866d882cd1515f.svg',
    'react js':     '../assets/5825b649c8c04dec13ecf01d0182401bd0ec71789d2fa06224866d882cd1515f.svg',
    reactjs:        '../assets/5825b649c8c04dec13ecf01d0182401bd0ec71789d2fa06224866d882cd1515f.svg',
    nextjs:         '../assets/d9435c4ede7133b376c0173a80226bb3856729366707cd96e9a66e39448d0288.svg',
    'next.js':      '../assets/d9435c4ede7133b376c0173a80226bb3856729366707cd96e9a66e39448d0288.svg',
    tailwind:       '../assets/f8cec54589553807eb603bcaf4e056aa090196211698b056542e3cc62a2f3448.svg',
    tailwindcss:    '../assets/f8cec54589553807eb603bcaf4e056aa090196211698b056542e3cc62a2f3448.svg',
    'tailwind css': '../assets/f8cec54589553807eb603bcaf4e056aa090196211698b056542e3cc62a2f3448.svg',
    vite:           '../assets/f84e50febcb3a2a81399c9a1ae76d96dc235428202f91610b6f36bfb5b62051a.svg',
    nodejs:         '../assets/3218687c5ea24a4d4c0a33dc5c287da38c33a72dcfe9382469d7ce4e0bf661fb.svg',
    'node.js':      '../assets/3218687c5ea24a4d4c0a33dc5c287da38c33a72dcfe9382469d7ce4e0bf661fb.svg',
    'node js':      '../assets/3218687c5ea24a4d4c0a33dc5c287da38c33a72dcfe9382469d7ce4e0bf661fb.svg',
    php:            '../assets/f22619a19c99a123e4678d71826f65f223721a739631dff46de39827c9ee0633.svg',
    laravel:        '../assets/b293960cd642537d2b19a1442168a396f25bdd31eb10f4f92447623cfc5730df.svg',
    mysql:          '../assets/f73fa5d6b9da33fbf540ff96f5360c24b6d29d883ecfe6fcaecf89a8d3456067.svg',
    postgresql:     '../assets/f220a436258ed014c512ba4f9c0de6b9e5c2c4b55331a0a29f8c7a1a12c36443.svg',
    postgres:       '../assets/f220a436258ed014c512ba4f9c0de6b9e5c2c4b55331a0a29f8c7a1a12c36443.svg',
    python:         '../assets/71493b4a732f0532b3a03a7a95da3ee11a65766367c8303b901ffbe7bf91a3a2.svg',
    bootstrap:      '../assets/016c324b3743e9be8dc2ca3a89bb5bd169d417f4f29fe5e731b16644abeb12cf.svg',
    vue:            '../assets/4cc1153600c0845c645ac6c718c11d516d6899079a0dc406e3d62f68b1d02c49.svg',
    vuejs:          '../assets/4cc1153600c0845c645ac6c718c11d516d6899079a0dc406e3d62f68b1d02c49.svg',
    'vue.js':       '../assets/4cc1153600c0845c645ac6c718c11d516d6899079a0dc406e3d62f68b1d02c49.svg',
    firebase:       '../assets/6069e979418301117abe2223b62ffb9cedd8c5118fbd805da77170629eaef49c.svg',
    supabase:       '../assets/bb8d502577de5e864437542bc2655b5d4d4782589386fc4583d912f46ac73181.svg',
    git:            '../assets/717a57ea97bf7e86de721dab3e68afac66332a10676d5c9abce4ae6a5a9c9983.svg',
    docker:         '../assets/icons/docker.svg',
    vscode:         '../assets/503d580c442a7071aae180d9b4766e312e4600bf0e9d842b30f56d0e614eceb8.svg',
    'vs code':      '../assets/503d580c442a7071aae180d9b4766e312e4600bf0e9d842b30f56d0e614eceb8.svg',
    threejs:               '../assets/e4ee5630ae19950b31603bd894d1a6e99fe8f5c2cf7aa4ce6e8ca6214f63c077.svg',
    'three.js':            '../assets/e4ee5630ae19950b31603bd894d1a6e99fe8f5c2cf7aa4ce6e8ca6214f63c077.svg',
    drawio:                '../assets/fdf547c1573b445dcfbdc1ccd15129ec702802bdcfb3f3063a2008c38e8d986a.svg',
    'draw.io':             '../assets/fdf547c1573b445dcfbdc1ccd15129ec702802bdcfb3f3063a2008c38e8d986a.svg',
    'google looker studio': '../assets/4a3941bd2a164f656387dcc6e231697f2398b6ee6f6e9d2a3afe032cc2077ab4.svg',
    'looker studio':       '../assets/4a3941bd2a164f656387dcc6e231697f2398b6ee6f6e9d2a3afe032cc2077ab4.svg',
    looker:                '../assets/4a3941bd2a164f656387dcc6e231697f2398b6ee6f6e9d2a3afe032cc2077ab4.svg',
    'google sheets':       '../assets/2f15c51ea48cac508b16f589a53522fe060c7ed60c6ab483f78ac3b08b663b63.svg',
    googlesheets:          '../assets/2f15c51ea48cac508b16f589a53522fe060c7ed60c6ab483f78ac3b08b663b63.svg',
    spreadsheet:           '../assets/2f15c51ea48cac508b16f589a53522fe060c7ed60c6ab483f78ac3b08b663b63.svg'
  };
  const INVERT_ICONS = new Set(['nextjs', 'next.js', 'threejs', 'three.js']);
  const icoCode = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>`;

  (data.tech || []).forEach((name) => {
    const pill = document.createElement('span');
    pill.className = 'proj-pill';
    const key = name.trim().toLowerCase();
    const iconSrc = TECH_ICONS[key];
    if (iconSrc) {
      const img = document.createElement('img');
      img.src = iconSrc;
      img.alt = '';
      img.setAttribute('aria-hidden', 'true');
      if (INVERT_ICONS.has(key)) img.className = 'icon-invert';
      pill.appendChild(img);
    } else {
      pill.insertAdjacentHTML('beforeend', icoCode);
    }
    pill.appendChild(document.createTextNode(name));
    elPills.appendChild(pill);
  });

  const icoExternal = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>`;
  const icoFigma    = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 5.5A3.5 3.5 0 0 1 8.5 2H12v7H8.5A3.5 3.5 0 0 1 5 5.5z"></path><path d="M12 2h3.5a3.5 3.5 0 1 1 0 7H12V2z"></path><path d="M12 12.5a3.5 3.5 0 1 1 7 0 3.5 3.5 0 0 1-7 0z"></path><path d="M5 19.5A3.5 3.5 0 0 1 8.5 16H12v3.5a3.5 3.5 0 0 1-7 0z"></path><path d="M5 12.5A3.5 3.5 0 0 1 8.5 9H12v7H8.5A3.5 3.5 0 0 1 5 12.5z"></path></svg>`;
  const icoDrawio   = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="6" height="6" rx="1"></rect><rect x="15" y="15" width="6" height="6" rx="1"></rect><rect x="15" y="3" width="6" height="6" rx="1"></rect><line x1="9" y1="6" x2="15" y2="6"></line><line x1="6" y1="9" x2="6" y2="18"></line><line x1="6" y1="18" x2="15" y2="18"></line></svg>`;
  const icoChart    = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg>`;
  const icoSheet    = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"></rect><line x1="3" y1="9" x2="21" y2="9"></line><line x1="3" y1="15" x2="21" y2="15"></line><line x1="9" y1="9" x2="9" y2="21"></line></svg>`;
  const BTN_ICONS   = { external: icoExternal, figma: icoFigma, drawio: icoDrawio, chart: icoChart, sheet: icoSheet };

  const makeBtn = (label, icon, cls, url) => {
    if (url) {
      const a = document.createElement('a');
      a.href      = url;
      a.target    = '_blank';
      a.rel       = 'noopener noreferrer';
      a.className = `proj-action-btn ${cls}`;
      a.insertAdjacentHTML('beforeend', icon);
      a.appendChild(document.createTextNode(label));
      return a;
    }
    const b = document.createElement('button');
    b.type      = 'button';
    b.disabled  = true;
    b.title     = `${label} belum tersedia`;
    b.className = `proj-action-btn ${cls} disabled`;
    b.insertAdjacentHTML('beforeend', icon);
    b.appendChild(document.createTextNode(label));
    return b;
  };

  /* render tombol aksi khusus proyek jika tersedia, atau 3 tombol default */
  const actionList = Array.isArray(data.actions) && data.actions.length
    ? data.actions.map((item) => ({
        label: item.label,
        icon:  BTN_ICONS[item.icon] || icoExternal,
        cls:   item.cls || 'secondary',
        url:   item.url
      }))
    : [
        { label: 'Kunjungi Web',  icon: icoExternal, cls: 'visit',  url: data.visitUrl },
        { label: 'Desain Figma',  icon: icoFigma,    cls: 'figma',  url: data.figmaUrl },
        { label: 'Lihat draw.io', icon: icoDrawio,   cls: 'drawio', url: data.drawioUrl }
      ];

  if (actionList.length === 2) elActions.classList.add('cols-2');
  actionList.forEach((btn) => elActions.appendChild(makeBtn(btn.label, btn.icon, btn.cls, btn.url)));

  const slides = data.images || [];
  const total  = slides.length;
  let current  = 0;

  slides.forEach((img, i) => {
    const slide = document.createElement('div');
    slide.className = 'proj-carousel-slide';
    slide.setAttribute('role', 'group');
    slide.setAttribute('aria-roledescription', 'slide');
    slide.setAttribute('aria-label', `Slide ${i + 1} dari ${total}`);

    const im = document.createElement('img');
    im.src     = img.src;
    im.alt     = img.alt || `Screenshot ${i + 1}`;
    im.loading = i === 0 ? 'eager' : 'lazy';
    slide.appendChild(im);
    elTrack.appendChild(slide);

    const dot = document.createElement('button');
    dot.type      = 'button';
    dot.className = `proj-dot${i === 0 ? ' active' : ''}`;
    dot.setAttribute('aria-label', `Ke slide ${i + 1}`);
    dot.addEventListener('click', () => goTo(i));
    elDots.appendChild(dot);
  });

  if (total > 1) {
    elPrev.hidden = false;
    elNext.hidden = false;
  }

  const goTo = (idx) => {
    current = (idx + total) % total;
    elTrack.style.transform = `translateX(-${current * 100}%)`;
    document.querySelectorAll('.proj-dot').forEach((d, i) => {
      d.classList.toggle('active', i === current);
    });
  };

  elPrev.addEventListener('click', () => goTo(current - 1));
  elNext.addEventListener('click', () => goTo(current + 1));

  const car = document.getElementById('projCarousel');
  car.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft')  { goTo(current - 1); e.preventDefault(); }
    if (e.key === 'ArrowRight') { goTo(current + 1); e.preventDefault(); }
  });

  let touchX = 0;
  car.addEventListener('touchstart', (e) => { touchX = e.changedTouches[0].screenX; }, { passive: true });
  car.addEventListener('touchend',   (e) => {
    const dx = e.changedTouches[0].screenX - touchX;
    if (Math.abs(dx) > 40) goTo(current + (dx < 0 ? 1 : -1));
  }, { passive: true });
})();
