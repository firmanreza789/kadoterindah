// Potret ASCII interaktif dari assets/kado.jpeg dengan intro ketik terminal
(function () {
  'use strict';

  const ASCII_RAMP = '@%#*+=-:. ';
  const RAMP_LEN = ASCII_RAMP.length;

  const canvas = document.getElementById('ascii-portrait-canvas');
  const wrapEl = document.getElementById('ascii-canvas-wrap');

  if (!canvas || !wrapEl) return;

  const ctx = canvas.getContext('2d');
  const samplerCanvas = document.createElement('canvas');
  const samplerCtx = samplerCanvas.getContext('2d', { willReadFrequently: true });

  let activeSource = null;
  let activeAspect = 4 / 4.5;

  let cells = [];
  let cols = 0;
  let rows = 0;
  let cellW = 2.6;
  let cellH = 4.2;
  let logicalWidth = 680;
  let logicalHeight = 740;
  let fontSizePx = 4.8;

  let revealStart = performance.now();
  let asciiReadyToReveal = false;
  const REVEAL_DURATION_MS = 2400;

  const pointer = {
    x: -9999,
    y: -9999,
    vx: 0,
    vy: 0,
    active: false
  };

  // Cadangan potret kalau assets/kado.jpeg belum ada atau gagal dimuat
  function buildFallbackPortraitCanvas() {
    const w = 640;
    const h = 720;
    const fc = document.createElement('canvas');
    fc.width = w;
    fc.height = h;
    const fctx = fc.getContext('2d');

    fctx.fillStyle = '#05060B';
    fctx.fillRect(0, 0, w, h);

    const sweaterGrad = fctx.createLinearGradient(w * 0.2, h * 0.62, w * 0.8, h);
    sweaterGrad.addColorStop(0, '#E06D48');
    sweaterGrad.addColorStop(0.55, '#C85230');
    sweaterGrad.addColorStop(1, '#6E2B18');
    fctx.fillStyle = sweaterGrad;
    fctx.beginPath();
    fctx.ellipse(w * 0.5, h * 0.92, 235, 195, 0, Math.PI, 0, false);
    fctx.closePath();
    fctx.fill();

    fctx.fillStyle = '#F2EAD9';
    fctx.beginPath();
    fctx.ellipse(w * 0.5, h * 0.74, 96, 36, 0, 0, Math.PI * 2);
    fctx.fill();

    fctx.fillStyle = '#B97E63';
    fctx.fillRect(w * 0.5 - 46, h * 0.62, 92, 74);

    const earGrad = fctx.createRadialGradient(w * 0.23, h * 0.45, 4, w * 0.23, h * 0.45, 38);
    earGrad.addColorStop(0, '#F0B898');
    earGrad.addColorStop(1, '#A6684E');
    fctx.fillStyle = earGrad;
    fctx.beginPath();
    fctx.ellipse(w * 0.235, h * 0.455, 26, 38, -0.12, 0, Math.PI * 2);
    fctx.fill();

    fctx.beginPath();
    fctx.ellipse(w * 0.765, h * 0.455, 26, 38, 0.12, 0, Math.PI * 2);
    fctx.fill();

    const faceGrad = fctx.createRadialGradient(w * 0.43, h * 0.36, 24, w * 0.5, h * 0.43, 195);
    faceGrad.addColorStop(0, '#FFE4CE');
    faceGrad.addColorStop(0.42, '#F4C1A1');
    faceGrad.addColorStop(0.78, '#CE8B6B');
    faceGrad.addColorStop(1, '#7D4935');

    fctx.fillStyle = faceGrad;
    fctx.beginPath();
    fctx.ellipse(w * 0.5, h * 0.43, 166, 182, 0, 0, Math.PI * 2);
    fctx.fill();

    const leftCheek = fctx.createRadialGradient(w * 0.37, h * 0.49, 5, w * 0.37, h * 0.49, 54);
    leftCheek.addColorStop(0, 'rgba(226, 112, 86, 0.52)');
    leftCheek.addColorStop(1, 'rgba(226, 112, 86, 0)');
    fctx.fillStyle = leftCheek;
    fctx.beginPath();
    fctx.arc(w * 0.37, h * 0.49, 54, 0, Math.PI * 2);
    fctx.fill();

    const rightCheek = fctx.createRadialGradient(w * 0.63, h * 0.49, 5, w * 0.63, h * 0.49, 54);
    rightCheek.addColorStop(0, 'rgba(226, 112, 86, 0.48)');
    rightCheek.addColorStop(1, 'rgba(226, 112, 86, 0)');
    fctx.fillStyle = rightCheek;
    fctx.beginPath();
    fctx.arc(w * 0.63, h * 0.49, 54, 0, Math.PI * 2);
    fctx.fill();

    const hairGrad = fctx.createLinearGradient(w * 0.3, h * 0.16, w * 0.7, h * 0.36);
    hairGrad.addColorStop(0, '#3D2B24');
    hairGrad.addColorStop(0.5, '#241915');
    hairGrad.addColorStop(1, '#593A2C');
    fctx.fillStyle = hairGrad;
    fctx.beginPath();
    fctx.ellipse(w * 0.5, h * 0.27, 154, 84, 0, Math.PI * 0.96, Math.PI * 2.04);
    fctx.quadraticCurveTo(w * 0.56, h * 0.33, w * 0.47, h * 0.29);
    fctx.quadraticCurveTo(w * 0.39, h * 0.34, w * 0.34, h * 0.28);
    fctx.closePath();
    fctx.fill();

    fctx.strokeStyle = '#4A3128';
    fctx.lineWidth = 6;
    fctx.lineCap = 'round';
    fctx.beginPath();
    fctx.moveTo(w * 0.35, h * 0.385);
    fctx.quadraticCurveTo(w * 0.395, h * 0.362, w * 0.44, h * 0.38);
    fctx.moveTo(w * 0.56, h * 0.38);
    fctx.quadraticCurveTo(w * 0.605, h * 0.362, w * 0.65, h * 0.385);
    fctx.stroke();

    function drawEye(cx, cy) {
      fctx.fillStyle = '#FFFDF9';
      fctx.beginPath();
      fctx.ellipse(cx, cy, 26, 20, 0, 0, Math.PI * 2);
      fctx.fill();

      fctx.fillStyle = '#2B1B16';
      fctx.beginPath();
      fctx.arc(cx, cy + 1, 15, 0, Math.PI * 2);
      fctx.fill();

      fctx.fillStyle = '#FFFFFF';
      fctx.beginPath();
      fctx.arc(cx - 5, cy - 5, 5.5, 0, Math.PI * 2);
      fctx.fill();

      fctx.beginPath();
      fctx.arc(cx + 5, cy + 5, 2.2, 0, Math.PI * 2);
      fctx.fill();
    }

    drawEye(w * 0.395, h * 0.425);
    drawEye(w * 0.605, h * 0.425);

    fctx.fillStyle = 'rgba(130, 70, 48, 0.45)';
    fctx.beginPath();
    fctx.ellipse(w * 0.5, h * 0.495, 18, 9, 0, 0, Math.PI);
    fctx.fill();

    fctx.fillStyle = 'rgba(255, 245, 235, 0.72)';
    fctx.beginPath();
    fctx.arc(w * 0.492, h * 0.478, 8, 0, Math.PI * 2);
    fctx.fill();

    fctx.fillStyle = '#8C3828';
    fctx.beginPath();
    fctx.arc(w * 0.5, h * 0.535, 38, 0.08 * Math.PI, 0.92 * Math.PI, false);
    fctx.closePath();
    fctx.fill();

    fctx.fillStyle = '#FFFDF9';
    fctx.fillRect(w * 0.5 - 11, h * 0.553, 10, 8);
    fctx.fillRect(w * 0.5 + 1, h * 0.553, 10, 8);

    return fc;
  }

  // Ubah piksel foto jadi grid karakter ASCII sesuai ukuran layar
  function rebuildAsciiGrid() {
    if (!activeSource) return;

    const availW = Math.max(280, Math.min(700, wrapEl.clientWidth - 24));
    const maxH = Math.max(360, Math.min(680, window.innerHeight * 0.75));

    let targetW = availW;
    let targetH = targetW / activeAspect;
    if (targetH > maxH) {
      targetH = maxH;
      targetW = targetH * activeAspect;
    }

    const isCompact = availW < 500;
    cellW = isCompact ? 2.4 : 2.6;
    cellH = isCompact ? 3.8 : 4.2;
    fontSizePx = isCompact ? 4.4 : 4.8;

    cols = Math.max(44, Math.floor(targetW / cellW));
    rows = Math.max(40, Math.floor(targetH / cellH));

    logicalWidth = Math.round(cols * cellW);
    logicalHeight = Math.round(rows * cellH);

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(logicalWidth * dpr);
    canvas.height = Math.round(logicalHeight * dpr);
    canvas.style.width = `${logicalWidth}px`;
    canvas.style.height = `${logicalHeight}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    samplerCanvas.width = cols;
    samplerCanvas.height = rows;
    samplerCtx.fillStyle = '#05060B';
    samplerCtx.fillRect(0, 0, cols, rows);

    const srcW = activeSource.naturalWidth || activeSource.width;
    const srcH = activeSource.naturalHeight || activeSource.height;
    // Pakai rasio piksel logis (bukan cols/rows) karena tiap karakter lebih tinggi dari lebarnya
    const srcRatio = srcW / srcH;
    const dstRatio = logicalWidth / logicalHeight;

    let sx = 0, sy = 0, sw = srcW, sh = srcH;
    if (srcRatio > dstRatio) {
      sw = srcH * dstRatio;
      sx = (srcW - sw) * 0.5;
    } else {
      sh = srcW / dstRatio;
      sy = (srcH - sh) * 0.35;
    }

    samplerCtx.drawImage(activeSource, sx, sy, sw, sh, 0, 0, cols, rows);
    const imgData = samplerCtx.getImageData(0, 0, cols, rows).data;

    const centerX = cols * 0.5;
    const centerY = rows * 0.45;
    const maxDist = Math.hypot(centerX, centerY) || 1;

    cells = new Array(cols * rows);

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const idx = r * cols + c;
        const p = idx * 4;

        let cr = imgData[p];
        let cg = imgData[p + 1];
        let cb = imgData[p + 2];
        const ca = imgData[p + 3] / 255;

        cr *= ca;
        cg *= ca;
        cb *= ca;

        const lum = (0.299 * cr + 0.587 * cg + 0.114 * cb) / 255;
        const contrastLum = Math.min(1, Math.max(0, (lum - 0.06) * 1.18));
        const liftedLum = Math.pow(contrastLum, 0.95);

        const rampIdx = Math.min(
          RAMP_LEN - 1,
          Math.max(0, Math.floor((1 - liftedLum) * (RAMP_LEN - 1)))
        );
        const ch = ASCII_RAMP[rampIdx];

        const boost = 1.16;
        const rr = Math.min(255, Math.round(cr * boost + 10 * liftedLum));
        const gg = Math.min(255, Math.round(cg * boost + 8 * liftedLum));
        const bb = Math.min(255, Math.round(cb * boost + 6 * liftedLum));

        const distNorm = Math.hypot(c - centerX, r - centerY) / maxDist;
        const scanNorm = r / rows;
        const delay = Math.min(0.84, distNorm * 0.56 + scanNorm * 0.24 + ((c * 17 + r * 31) % 19) * 0.003);

        cells[idx] = {
          homeX: c * cellW + cellW * 0.5,
          homeY: r * cellH + cellH * 0.5,
          dx: 0,
          dy: 0,
          vx: 0,
          vy: 0,
          char: ch,
          rampIdx: rampIdx,
          lum: liftedLum,
          r: rr,
          g: gg,
          b: bb,
          color: `rgb(${rr},${gg},${bb})`,
          delay: delay
        };
      }
    }
  }

  function loadDefaultPhoto() {
    const img = new Image();
    img.crossOrigin = 'anonymous';

    img.onload = function () {
      activeSource = img;
      activeAspect = Math.max(0.68, Math.min(1.35, img.naturalWidth / img.naturalHeight));
      rebuildAsciiGrid();
      revealStart = performance.now();
    };

    img.onerror = function () {
      const fallbackCanvas = buildFallbackPortraitCanvas();
      activeSource = fallbackCanvas;
      activeAspect = fallbackCanvas.width / fallbackCanvas.height;
      rebuildAsciiGrid();
      revealStart = performance.now();
    };

    img.src = 'assets/kado.jpeg';
  }

  // Loop render dan efek dorong kursor pada karakter ASCII
  function renderFrame(now) {
    ctx.clearRect(0, 0, logicalWidth, logicalHeight);

    if (!cells.length || !asciiReadyToReveal) {
      requestAnimationFrame(renderFrame);
      return;
    }

    const globalProgress = Math.min(1, (now - revealStart) / REVEAL_DURATION_MS);

    ctx.font = `600 ${fontSizePx}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const radius = 88;
    const radiusSq = radius * radius;

    for (let i = 0; i < cells.length; i++) {
      const cell = cells[i];

      if (cell.lum < 0.08 || cell.char === ' ') continue;

      const localT = (globalProgress - cell.delay) / 0.16;
      if (localT <= 0) continue;

      if (pointer.active) {
        const px = cell.homeX + cell.dx - pointer.x;
        const py = cell.homeY + cell.dy - pointer.y;
        const distSq = px * px + py * py;

        if (distSq < radiusSq && distSq > 0.01) {
          const dist = Math.sqrt(distSq);
          const force = (1 - dist / radius) * 3.1;
          cell.vx += (px / dist) * force + pointer.vx * 0.035;
          cell.vy += (py / dist) * force + pointer.vy * 0.035;
        }
      }

      cell.vx += -cell.dx * 0.11;
      cell.vy += -cell.dy * 0.11;
      cell.vx *= 0.80;
      cell.vy *= 0.80;
      cell.dx += cell.vx;
      cell.dy += cell.vy;

      let drawChar = cell.char;

      if (localT < 1) {
        const scrambleIdx = (cell.rampIdx + Math.floor((1 - localT) * 18)) % (RAMP_LEN - 2);
        drawChar = ASCII_RAMP[scrambleIdx];
        ctx.globalAlpha = Math.max(0.15, localT);
        ctx.fillStyle = localT < 0.45 ? '#FB6F4D' : cell.color;
      } else {
        ctx.globalAlpha = 1;
        const disp = Math.abs(cell.dx) + Math.abs(cell.dy);
        if (disp > 4.5) {
          const lr = Math.min(255, cell.r + 32);
          const lg = Math.min(255, cell.g + 20);
          const lb = Math.min(255, cell.b + 14);
          ctx.fillStyle = `rgb(${lr},${lg},${lb})`;
        } else {
          ctx.fillStyle = cell.color;
        }
      }

      ctx.fillText(drawChar, cell.homeX + cell.dx, cell.homeY + cell.dy);
    }

    ctx.globalAlpha = 1;
    pointer.vx *= 0.85;
    pointer.vy *= 0.85;

    requestAnimationFrame(renderFrame);
  }

  function updatePointerFromClient(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const nx = ((clientX - rect.left) / rect.width) * logicalWidth;
    const ny = ((clientY - rect.top) / rect.height) * logicalHeight;

    if (pointer.active) {
      pointer.vx = nx - pointer.x;
      pointer.vy = ny - pointer.y;
    }
    pointer.x = nx;
    pointer.y = ny;
    pointer.active = true;
  }

  canvas.addEventListener('pointermove', function (e) {
    updatePointerFromClient(e.clientX, e.clientY);
  });

  canvas.addEventListener('pointerdown', function (e) {
    updatePointerFromClient(e.clientX, e.clientY);
  });

  canvas.addEventListener('pointerleave', function () {
    pointer.active = false;
    pointer.x = -9999;
    pointer.y = -9999;
  });

  canvas.addEventListener('touchmove', function (e) {
    if (e.touches && e.touches[0]) {
      updatePointerFromClient(e.touches[0].clientX, e.touches[0].clientY);
    }
  }, { passive: true });

  canvas.addEventListener('touchend', function () {
    pointer.active = false;
  });

  let resizeTimer = null;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(rebuildAsciiGrid, 150);
  });

  function mulaiPotretAscii() {
    wrapEl.classList.remove('is-waiting');
    revealStart = performance.now();
    asciiReadyToReveal = true;
  }

  function jalankanIntroTerminal() {
    const elOverlay = document.getElementById('terminal-intro');
    const elKetik = document.getElementById('term-typed');
    const elKursor = document.getElementById('term-cursor');
    const elOutput = document.getElementById('term-output');

    if (!elOverlay || !elKetik || !elOutput) {
      mulaiPotretAscii();
      return;
    }

    const perintah = 'buka kado-farez-zairan-tsaqib.jpg';
    let idxHuruf = 0;

    function tambahBaris(teks, selesai) {
      const baris = document.createElement('div');
      baris.className = selesai ? 'term-out-row term-out-row--done' : 'term-out-row';
      baris.textContent = teks;
      elOutput.appendChild(baris);
    }

    function ketikBerikutnya() {
      if (idxHuruf < perintah.length) {
        elKetik.textContent += perintah.charAt(idxHuruf);
        idxHuruf += 1;
        const jedaKetik = 36 + ((idxHuruf * 17) % 34);
        setTimeout(ketikBerikutnya, jedaKetik);
        return;
      }

      setTimeout(function () {
        if (elKursor) elKursor.style.display = 'none';
        tambahBaris('Membuka foto: Farez Zairan Tsaqib...', false);

        setTimeout(function () {
          tambahBaris('Menampilkan potret ulang tahun pertama...', true);

          setTimeout(function () {
            elOverlay.classList.add('is-hiding');
            setTimeout(function () {
              elOverlay.hidden = true;
              mulaiPotretAscii();
            }, 320);
          }, 520);
        }, 480);
      }, 240);
    }

    setTimeout(ketikBerikutnya, 260);
  }

  // Lanjutkan musik latar hanya jika kado.html dibuka langsung (bukan lewat overlay Familykecil.html)
  function lanjutkanMusikLatar() {
    const params = new URLSearchParams(window.location.search);
    if (params.get('embedded') === '1') return;

    const elAudio = document.getElementById('bg-music');
    if (!elAudio) return;

    const posisiTersimpan = parseFloat(sessionStorage.getItem('musik_posisi') || '');
    const detikLanjut = Number.isFinite(posisiTersimpan) && posisiTersimpan > 0 ? posisiTersimpan : 90;
    elAudio.volume = 0.75;
    let sudahAturPosisi = false;

    function aturPosisi() {
      if (sudahAturPosisi) return;
      if (elAudio.readyState >= 1 && elAudio.duration > detikLanjut) {
        elAudio.currentTime = detikLanjut;
        sudahAturPosisi = true;
      }
    }

    function cobaPutar() {
      aturPosisi();
      const janji = elAudio.play();
      if (janji && typeof janji.then === 'function') {
        janji.then(function () {
          window.removeEventListener('click', cobaPutar);
          window.removeEventListener('touchstart', cobaPutar);
          window.removeEventListener('pointerdown', cobaPutar);
          window.removeEventListener('keydown', cobaPutar);
        }).catch(function () {});
      }
    }

    elAudio.addEventListener('loadedmetadata', aturPosisi);
    window.addEventListener('click', cobaPutar, { passive: true });
    window.addEventListener('touchstart', cobaPutar, { passive: true });
    window.addEventListener('pointerdown', cobaPutar, { passive: true });
    window.addEventListener('keydown', cobaPutar, { passive: true });

    cobaPutar();
  }

  document.addEventListener('contextmenu', function (e) {
    e.preventDefault();
  });

  document.addEventListener('dragstart', function (e) {
    e.preventDefault();
  });

  loadDefaultPhoto();
  requestAnimationFrame(renderFrame);
  jalankanIntroTerminal();
  lanjutkanMusikLatar();
})();