(function () {
  'use strict';

  function amankanXml(teks) {
    return String(teks || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }

  // Cadangan SVG rata tengah supaya aman dari object-fit: cover kalau foto asli belum diisi
  function buatSvgPengganti(opsi) {
    const src = opsi.src || 'assets/foto.jpg';
    const judul = opsi.title || 'Foto keluarga';
    const label = opsi.code || 'Album Farez';
    const pakaiOranye = Boolean(opsi.accent);
    const w = Number(opsi.width) || 640;
    const h = Number(opsi.height) || 700;

    const warnaAksen = pakaiOranye ? '#FB6F4D' : '#0294DA';
    const warnaKedua = pakaiOranye ? '#0294DA' : '#FB6F4D';
    const cx = Math.round(w / 2);
    const cy = Math.round(h / 2);

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
      <defs>
        <radialGradient id="washTop" cx="25%" cy="20%" r="65%">
          <stop offset="0%" stop-color="${warnaAksen}" stop-opacity="0.22"/>
          <stop offset="100%" stop-color="#0E1320" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="washBot" cx="80%" cy="85%" r="60%">
          <stop offset="0%" stop-color="${warnaKedua}" stop-opacity="0.14"/>
          <stop offset="100%" stop-color="#0E1320" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="${w}" height="${h}" fill="#0E1320"/>
      <rect width="${w}" height="${h}" fill="url(#washTop)"/>
      <rect width="${w}" height="${h}" fill="url(#washBot)"/>

      <g transform="translate(${cx - 22}, ${cy - 68})" fill="none" stroke="${warnaAksen}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" opacity="0.85">
        <rect x="4" y="8" width="36" height="28" rx="5"/>
        <circle cx="15" cy="18" r="3.5"/>
        <path d="m40 28-8.5-8.5L14 36"/>
      </g>

      <text x="${cx}" y="${cy - 4}" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="13" font-weight="500" fill="${warnaAksen}">${amankanXml(label)}</text>
      <text x="${cx}" y="${cy + 32}" text-anchor="middle" font-family="Instrument Serif, Georgia, serif" font-size="32" fill="#F4F6FA">${amankanXml(judul)}</text>
      <text x="${cx}" y="${cy + 60}" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="12" fill="#768199">${amankanXml(src)}</text>
    </svg>`;

    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
  }

  function pasangPengganti(img) {
    if (!img || img.dataset.fallbackApplied === 'true') return;
    img.dataset.fallbackApplied = 'true';

    const targetSrc = img.getAttribute('data-intended-src') || img.getAttribute('src') || 'assets/foto.jpg';
    img.setAttribute('data-intended-src', targetSrc);

    img.src = buatSvgPengganti({
      src: targetSrc,
      title: img.dataset.fallbackTitle || img.alt || 'Foto keluarga',
      code: img.dataset.fallbackCode || 'Album Farez',
      accent: img.dataset.fallbackAccent === 'true',
      width: img.dataset.fallbackW || 640,
      height: img.dataset.fallbackH || 700
    });
    img.classList.add('is-svg-fallback');
  }

  function pantauGambar(akar) {
    const lingkup = akar || document;
    const daftarGambar = lingkup.querySelectorAll('img[data-archival-img]');
    daftarGambar.forEach(function (img) {
      img.addEventListener('error', function () {
        pasangPengganti(img);
      });
      // Tangani juga gambar yang sudah gagal muat sebelum listener error sempat dipasang
      if (img.complete && img.naturalWidth === 0) {
        pasangPengganti(img);
      }
    });
  }

  window.ArchivalFallback = {
    createSvgUri: buatSvgPengganti,
    applyToImage: pasangPengganti,
    bindAll: pantauGambar
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      pantauGambar(document);
    });
  } else {
    pantauGambar(document);
  }
})();
